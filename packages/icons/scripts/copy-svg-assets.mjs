// tsc only emits compiled JS/d.ts — it never touches the real .svg files
// under src/svg/. This copies them into dist/svg/ verbatim so they ship with
// the published package and disk-icons.ts can resolve+fetch them at runtime
// from a URL relative to the compiled dist/index.js.

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const pkgRoot = join(root, "..");

cpSync(join(pkgRoot, "src", "svg"), join(pkgRoot, "dist", "svg"), { recursive: true });
console.log("Copied src/svg/ -> dist/svg/");

// Heroicons have no .svg files in the repo; write standalone ones from the same data the
// modules come from, so `@loomidev/icons/svg/heroicons/outline/bell.svg` resolves like the
// other sets.
const heroicons = JSON.parse(readFileSync(join(pkgRoot, "data", "heroicons.json"), "utf8"));
const paint = {
  outline: 'fill="none" stroke="currentColor" stroke-width="1.5"',
  solid: 'fill="currentColor"',
};
for (const [variant, icons] of Object.entries(heroicons)) {
  const dir = join(pkgRoot, "dist", "svg", "heroicons", variant);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [name, markup] of Object.entries(icons)) {
    writeFileSync(
      join(dir, `${name}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${paint[variant]}>${markup}</svg>\n`,
    );
  }
}
console.log("Wrote dist/svg/heroicons/");
