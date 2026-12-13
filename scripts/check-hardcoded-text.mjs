// Fails when a component template contains literal English copy instead of a translation key.
//
// Built-in text goes through loomiT()/loomiDefaultText() so setLoomiLocale() reaches it. A
// literal `aria-label="Close"` is easy to miss in review (only screen-reader users hear it)
// and stays English in every locale, so this reads the component sources and reports:
//
//   - literal naming attributes:      aria-label="Close", placeholder="Search", title="Edit"
//   - literals inside their bindings: aria-label=${open ? "Collapse" : "Expand"}
//   - literal text nodes:             <button>Cancel</button>
//
// Property defaults (`label = "Navigation"`) aren't reported: those are public API values a
// consumer can override, handled case by case with loomiDefaultText().
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Text that is the same in every language, or isn't UI copy at all.
const ALLOWED = [
  // Card network names and the card-industry abbreviation.
  { file: "packages/creditcard/src/brand-icons.ts", text: /./ },
  { file: "packages/creditcard/src/loomi-creditcard.ts", text: /^CVC$/ },
];

const ATTRIBUTES =
  "aria-label|aria-description|aria-roledescription|aria-valuetext|placeholder|title|alt|label|[a-z-]+-label";
const LITERAL_ATTRIBUTE = new RegExp(`\\s(?:${ATTRIBUTES})="([A-Z][^"$]*)"`, "g");
const BOUND_ATTRIBUTE = new RegExp(`\\s\\.?(?:${ATTRIBUTES})=\\$\\{([^\\n]*)`, "g");
const STRING_IN_BINDING = /"([A-Z][a-z]+[^"]*)"/g;
const TEXT_NODE = /<[a-z][\w-]*(?:\s[^<>]*)?>\s*([A-Z][a-z][^<>${}]*)<\//g;

/** Blanks comments (keeping line numbers) so documentation examples aren't reported. */
const withoutComments = (source) =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .replace(/^(\s*)\/\/.*$/gm, "$1");

/** The part of a one-line binding up to its closing brace. */
function bindingSource(rest) {
  let depth = 1;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "{") depth++;
    else if (rest[i] === "}" && --depth === 0) return rest.slice(0, i);
  }
  return rest;
}

const problems = [];
const files = globSync("packages/*/src/**/*.ts", { cwd: rootDir }).filter(
  (file) => !/[\\/](generated|locales|react|react-types|heroicons)[\\/]/.test(file),
);

for (const file of files.sort()) {
  const source = withoutComments(readFileSync(path.join(rootDir, file), "utf8"));
  const report = (index, text) => {
    if (ALLOWED.some((entry) => entry.file === file && entry.text.test(text))) return;
    problems.push(`${file}:${source.slice(0, index).split("\n").length}  "${text.trim()}"`);
  };
  for (const match of source.matchAll(LITERAL_ATTRIBUTE)) report(match.index + 1, match[1]);
  for (const match of source.matchAll(TEXT_NODE)) report(match.index, match[1]);
  for (const match of source.matchAll(BOUND_ATTRIBUTE)) {
    for (const literal of bindingSource(match[1]).matchAll(STRING_IN_BINDING)) {
      report(match.index + 1, literal[1]);
    }
  }
}

if (problems.length) {
  console.error(
    `Hard-coded English in component templates. Add the text to packages/core/src/locales/en.ts and read it with loomiT():\n\n  ${problems.join("\n  ")}`,
  );
  process.exit(1);
}
console.log(`No hard-coded template text in ${files.length} source files.`);
