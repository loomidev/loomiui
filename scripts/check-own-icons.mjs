// Every icon a component draws by itself (a close button's "x-mark", say) must be imported and
// passed to provideLoomiIcons(), so it renders on first paint, in server HTML and with
// `@loomidev/icons/manual`. A name that's only written in the template still works in an
// ordinary app, because it loads late, so no test would notice.
//
// Looks for Heroicon names in icon positions and for the matching import in the same package.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packagesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "packages");
const heroicons = JSON.parse(
  readFileSync(path.join(packagesDir, "icons", "data", "heroicons.json"), "utf8"),
);
const names = new Set([...Object.keys(heroicons.outline), ...Object.keys(heroicons.solid)]);

/** Attributes, properties and calls whose value is an icon name. */
const POSITIONS = [
  /<loomi-icon\b[^>]*?\bname=("[^"]*"|\$\{[^}]*\})/g,
  /\b(?:prefix-|suffix-)?icon=("[^"]*"|\$\{[^}]*\})/g,
  /\bicon(?::| =) ?("[^"]*")/g,
  /\bloomiIcon\(("[^"]*")/g,
];

const problems = [];
let checked = 0;
for (const name of readdirSync(packagesDir).sort()) {
  const src = path.join(packagesDir, name, "src");
  if (name === "icons" || !existsSync(src)) continue;
  const used = new Map();
  const imported = new Set();
  for (const file of readdirSync(src).filter((entry) => entry.endsWith(".ts"))) {
    const code = readFileSync(path.join(src, file), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    for (const [, icon] of code.matchAll(/heroicons\/(?:outline|solid)\/([a-z0-9-]+)\.js/g)) {
      imported.add(icon);
    }
    for (const pattern of POSITIONS) {
      for (const [, value] of code.matchAll(pattern)) {
        for (const [, icon] of value.matchAll(/"([a-z0-9-]+)"/g)) {
          if (names.has(icon)) used.set(icon, file);
        }
      }
    }
  }
  checked += used.size;
  for (const [icon, file] of used) {
    if (!imported.has(icon)) problems.push(`packages/${name}/src/${file}: "${icon}"`);
  }
}

if (problems.length > 0) {
  console.error("These built-in icons aren't provided by the component that draws them:");
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(
    '\nImport each one ("@loomidev/icons/heroicons/outline/<name>.js") and pass it to provideLoomiIcons().',
  );
  process.exit(1);
}
console.log(`All ${checked} built-in icons are provided by their components.`);
