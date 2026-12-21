import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Published declarations must use explicit .js specifiers, otherwise
// node16/nodenext consumers cannot resolve them and types fall back to any.
const root = resolve(__dirname, "..");
const scriptUrl = pathToFileURL(
  join(root, "scripts", "fix-dts-extensions.mjs"),
).href;

describe("fix-dts-extensions", () => {
  let dir: string;
  const write = (rel: string, text: string) => {
    mkdirSync(join(dir, rel, ".."), { recursive: true });
    writeFileSync(join(dir, rel), text);
  };

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "dts-"));
    for (const f of ["a", "b", "x", "lib/c", "dir/index", "dir/inner"])
      write(`${f}.d.ts`, "export {};\n");
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it("rewrites every import and export form", async () => {
    const { fixDeclarations } = await import(/* @vite-ignore */ scriptUrl);
    const input = [
      'import x from "./a";',
      'export * from "./b";',
      "export { y } from './lib/c';",
      "import type { T } from './a';",
      "export * as ns from './dir';",
      'import "./x";',
      "export declare const v: typeof import('./x');",
      "export type D = import('./dir/').D;",
      "declare module './a' {}",
      "import {",
      "  one,",
      "  two,",
      '} from "./a";',
      "",
    ].join("\n");
    write(
      "sub/index.d.ts",
      input.replace(/\.\//g, "../").replace("../lib/c", "../lib/c"),
    );
    write("index.d.ts", input);
    const result = fixDeclarations(dir);
    expect(result.unresolved).toBe(0);
    expect(readFileSync(join(dir, "index.d.ts"), "utf8")).toBe(
      [
        'import x from "./a.js";',
        'export * from "./b.js";',
        "export { y } from './lib/c.js';",
        "import type { T } from './a.js';",
        "export * as ns from './dir/index.js';",
        'import "./x.js";',
        "export declare const v: typeof import('./x.js');",
        "export type D = import('./dir/index.js').D;",
        "declare module './a.js' {}",
        "import {",
        "  one,",
        "  two,",
        '} from "./a.js";',
        "",
      ].join("\n"),
    );
    expect(readFileSync(join(dir, "sub/index.d.ts"), "utf8")).toContain(
      'from "../a.js"',
    );
  });

  it("leaves already-correct, asset and package specifiers alone", async () => {
    const { fixDeclarations } = await import(/* @vite-ignore */ scriptUrl);
    const input = [
      "export * from './b.js';",
      "import data from './data.json';",
      "import '../styles/x.css';",
      "import pkg from 'pkg';",
      "import sub from 'pkg/sub';",
      "",
    ].join("\n");
    write("index.d.ts", input);
    const result = fixDeclarations(dir);
    expect(readFileSync(join(dir, "index.d.ts"), "utf8")).toBe(input);
    expect(result).toEqual({ changed: 0, unresolved: 0 });
  });

  it("ignores import-like text in comments and string literals", async () => {
    const { fixDeclarations } = await import(/* @vite-ignore */ scriptUrl);
    const input = [
      "/**",
      " * @example",
      " * import { y } from './a';",
      " * import { z } from './missing';",
      " */",
      "export declare const s: \"import('./a')\";",
      "// export * from './b';",
      "export * from './b';",
      "",
    ].join("\n");
    write("index.d.ts", input);
    const result = fixDeclarations(dir);
    expect(readFileSync(join(dir, "index.d.ts"), "utf8")).toBe(
      input.replace("\nexport * from './b'", "\nexport * from './b.js'"),
    );
    expect(result).toEqual({ changed: 1, unresolved: 0 });
  });

  it("warns about and counts unresolved relative specifiers", async () => {
    const { fixDeclarations, fixSpecifier } = await import(
      /* @vite-ignore */ scriptUrl
    );
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const file = join(dir, "index.d.ts");
    write("index.d.ts", "export * from './missing';\n");
    expect(fixSpecifier(file, "./missing")).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      `fix-dts-extensions: unresolved ./missing in ${file}`,
    );
    const result = fixDeclarations(dir);
    expect(result.unresolved).toBe(1);
    expect(readFileSync(file, "utf8")).toBe("export * from './missing';\n");
  });
});
