// Rewrites extensionless relative specifiers in dist/types/**/*.d.ts so they
// resolve under "moduleResolution": "node16" / "nodenext". The package sets
// "type": "module", so those resolvers require explicit `.js` or `/index.js`.
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// Collects the string literals TypeScript treats as module specifiers, in
// source order. Reading the syntax tree rather than matching text leaves
// import-like content in comments and string literals alone.
function moduleSpecifiers(file, source) {
  const found = [];
  const visit = (node) => {
    let spec;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      spec = node.moduleSpecifier;
    } else if (ts.isImportTypeNode(node)) {
      spec = node.argument.literal;
    } else if (ts.isExternalModuleReference(node)) {
      spec = node.expression;
    } else if (ts.isModuleDeclaration(node)) {
      spec = node.name;
    }
    if (spec && ts.isStringLiteral(spec)) found.push(spec);
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true));
  return found;
}

export function fixSpecifier(file, spec) {
  if (/\.(?:js|mjs|cjs|json|css)$/.test(spec)) return spec;
  const target = resolve(dirname(file), spec);
  if (existsSync(`${target}.d.ts`)) return `${spec}.js`;
  if (existsSync(join(target, "index.d.ts"))) {
    return `${spec.replace(/\/$/, "")}/index.js`;
  }
  console.warn(`fix-dts-extensions: unresolved ${spec} in ${file}`);
  return null;
}

export function fixDeclarations(dir) {
  let changed = 0;
  let unresolved = 0;
  const walk = (current) => {
    for (const name of readdirSync(current)) {
      const path = join(current, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".d.ts")) {
        const source = readFileSync(path, "utf8");
        let next = source;
        // Last first, so earlier positions stay valid while splicing.
        for (const node of moduleSpecifiers(path, source).reverse()) {
          const spec = node.text;
          if (!/^\.{1,2}(?:\/|$)/.test(spec)) continue;
          const fixed = fixSpecifier(path, spec);
          if (fixed === null) {
            unresolved++;
            continue;
          }
          // Replace only the text between the quotes.
          next =
            next.slice(0, node.getStart() + 1) +
            fixed +
            next.slice(node.getEnd() - 1);
        }
        if (next !== source) {
          writeFileSync(path, next);
          changed++;
        }
      }
    }
  };
  walk(dir);
  return { changed, unresolved };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const dir = resolve(process.argv[2] ?? "dist/types");
  const { changed, unresolved } = fixDeclarations(dir);
  console.log(`fix-dts-extensions: updated ${changed} files in ${dir}`);
  if (unresolved > 0) {
    console.error(`fix-dts-extensions: ${unresolved} unresolved specifiers`);
    process.exitCode = 1;
  }
}
