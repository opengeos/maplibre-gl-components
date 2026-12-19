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

const SPECIFIER = /(\b(?:from|import)\s*\(?\s*)(['"])(\.{1,2}(?:\/[^'"]*)?)\2/g;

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
        const next = source.replace(SPECIFIER, (match, head, quote, spec) => {
          const fixed = fixSpecifier(path, spec);
          if (fixed === null) {
            unresolved++;
            return match;
          }
          return fixed === spec ? match : `${head}${quote}${fixed}${quote}`;
        });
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
