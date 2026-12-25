// Generates the loomi design tokens.
//
//   1. src/generated/tokens.css.ts  -> `themeStyles` (a Lit CSSResult) containing the
//      `:host` block that declares every `--loomi-<color>-<shade>` slot with a sensible
//      default, plus a small base reset. This is what every component pulls in so the
//      `var(--loomi-*)` references in compiled utilities resolve inside the Shadow DOM.
//
//   2. src/tailwind-colors.css -> a `@theme inline { --color-*: var(--loomi-*) }` block
//      for authoring components against Tailwind. It contains NO hex values; it only maps
//      Tailwind color utilities onto the overridable `--loomi-*` slots.
//
// Default color VALUES are read straight from Tailwind's own default ramps so we never
// hand-type hex/oklch and never drift from a recognised palette.

import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expandSemanticRefs } from "../../../scripts/lib/semantic-tokens.mjs";

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");

const palette = JSON.parse(readFileSync(resolve(pkgRoot, "palette.json"), "utf8"));
const { colors, shades, ramps } = palette;
const prefix = palette.prefix ?? "loomi";
const pub = (color, shade) => `--${prefix}-${color}-${shade}`; // public override slot
const priv = (color, shade) => `--_${prefix}-${color}-${shade}-default`; // private default

// --- read Tailwind's default color ramps (oklch) as the source of default values ---
const twTheme = readFileSync(require.resolve("tailwindcss/theme.css"), "utf8");
const defaults = {}; // { ramp: { shade: value } }
const re = /--color-([a-z]+)-(\d+)\s*:\s*([^;]+);/g;
let m;
while ((m = re.exec(twTheme)) !== null) {
  const [, ramp, shade, value] = m;
  (defaults[ramp] ??= {})[shade] = value.trim();
}

function defaultFor(colorName, shade) {
  const ramp = ramps[colorName] ?? colorName;
  const value = defaults[ramp]?.[String(shade)];
  if (!value) {
    throw new Error(
      `No Tailwind default found for ramp "${ramp}" shade ${shade} (color "${colorName}"). ` +
        `Check packages/theme/palette.json against your installed tailwindcss version.`,
    );
  }
  return value;
}

// --- 1. tokens (:host defaults) ---
//
// IMPORTANT: defaults are declared as PRIVATE slots `--_loomi-<color>-<shade>` on
// :host, not as the public `--loomi-<color>-<shade>` slot. If we declared the public
// slot on :host, that element-local declaration would beat any value inherited from
// the consumer's :root/body, making global theme overrides impossible. Instead,
// utilities resolve `var(--loomi-X, var(--_loomi-X-default))`: the public slot is left
// undeclared (so a :root override inherits straight through the shadow boundary), and
// the private slot supplies the fallback default. No hex ever lands in a utility.
const tokenLines = [];
for (const color of colors) {
  for (const shade of shades) {
    tokenLines.push(`  ${priv(color, shade)}: ${defaultFor(color, shade)};`);
  }
}

// --- semantic surface/text tokens ---
//
// Every "white card" component (card, input, select, table, dropmenu, ...) repeats the
// same handful of roles: a surface background, a couple of border weights, a hover/muted
// background, and a few text-emphasis levels. Rather than hand-editing dark-mode
// overrides into every component's plain CSS, those roles are named once here and
// re-pointed at different `gray` shades in dark mode (see darkDocumentCss). Components should
// reference `var(--loomi-surface)` / `var(--loomi-text)` etc., never raw gray shades, for
// anything that should flip with the consumer's dark-mode toggle.
//
// These are plain aliases (not their own override slot) — they compose from the
// already-overridable `--loomi-gray-*` tokens via the same public/private fallback
// chain, so re-theming the gray ramp re-themes dark-mode surfaces for free.
const gray = (shade) => `var(${pub("gray", shade)}, var(${priv("gray", shade)}))`;
const primary = (shade) => `var(${pub("primary", shade)}, var(${priv("primary", shade)}))`;

const SEMANTIC_LIGHT = {
  surface: null, // resolved to white by surfaceLines(); key kept here only for ordering
  "surface-border": gray(200),
  "surface-border-subtle": gray(100),
  "surface-hover": gray(100),
  "surface-hover-primary": primary(600),
  "surface-muted": gray(50),
  "focus-ring": primary(100),
  "focus-ring-color": primary(600),
  text: gray(900),
  "text-on-primary": `var(--${prefix}-white, #ffffff)`,
  "text-secondary": gray(700),
  // The muted/faint tiers sit one step darker than the obvious choices so that every
  // text token clears WCAG AA (4.5:1) against --loomi-surface. gray-400 on white is
  // 2.60:1 and gray-500 is 4.84:1, so faint text — placeholders, most notably — has to
  // start at gray-500, which in turn pushes muted to gray-600 to stay a distinct tier.
  "text-muted": gray(600),
  "text-faint": gray(500),
};
const SEMANTIC_DARK = {
  surface: gray(800),
  "surface-border": gray(700),
  "surface-border-subtle": gray(700),
  "surface-hover": gray(700),
  "surface-hover-primary": primary(600),
  "surface-muted": gray(900),
  "focus-ring": `color-mix(in srgb, ${primary(500)} 40%, transparent)`,
  "focus-ring-color": primary(500),
  text: gray(100),
  "text-on-primary": `var(--${prefix}-white, #ffffff)`,
  // Same AA constraint mirrored against the dark surface (gray-800): gray-500 is only
  // 3.03:1 there, so faint starts at gray-400 (5.64:1) and the tiers above it shift one
  // step lighter to stay distinguishable.
  "text-secondary": gray(200),
  "text-muted": gray(300),
  "text-faint": gray(400),
};
// Declared as PRIVATE `--_loomi-<name>-default` slots, like the palette, so a page's
// `:root { --loomi-text-on-primary: #111 }` inherits into every component. Components
// reference `var(--loomi-<name>, var(--_loomi-<name>-default))`; the component style
// build expands the short form (see scripts/lib/semantic-tokens.mjs).
const surfaceLines = (map, surfaceValue) =>
  Object.entries(map)
    .map(
      ([name, value]) =>
        `  --_${prefix}-${name}-default: ${name === "surface" ? surfaceValue : value};`,
    )
    .join("\n");

// Dark mode. `:host-context(.dark)` would be the obvious tool, but only Chromium has it:
// Safari and Firefox drop the rule, so their components stayed light on a dark page.
// Instead each component's :host takes a semantic default from an inherited
// `--_loomi-dark-<name>` slot when one is set, and falls back to the light value:
//
//   --_loomi-surface-default: var(--_loomi-dark-surface, var(--loomi-white));
//
// The dark slots are set by darkDocumentCss below, which @loomidev/core adds to the page
// once. Custom properties inherit through every shadow boundary, so a component nested in
// another component's shadow root gets them too, in every browser.
const darkSlot = (name) => `--_${prefix}-dark-${name}`;
const hostSurfaceLines = (lightMap, surfaceValue) =>
  Object.entries(lightMap)
    .map(([name, value]) => {
      const light = name === "surface" ? surfaceValue : value;
      return `  --_${prefix}-${name}-default: var(${darkSlot(name)}, ${light});`;
    })
    .join("\n");

// --- dimension tokens (corner radius) ---
//
// Semantic radius scale — NOT one value for everything. Same public/private pattern as
// colors: the PUBLIC slot (e.g. `--loomi-control-radius`) is intentionally left undeclared
// on :host so a consumer's `:root { --loomi-control-radius: 0 }` inherits straight through
// the shadow boundary. The PRIVATE `--_loomi-<name>-default` slot below supplies the
// built-in default. Components consume `var(--loomi-<name>, var(--_loomi-<name>-default))`,
// so: a per-instance attribute (which declares the public slot on :host) wins over a global
// theme override, which wins over this default.
const RADIUS_DEFAULTS = {
  "control-radius": "0.5rem", // inputs, selects, buttons, small interactive controls
  "panel-radius": "0.875rem", // cards, modals, popovers, menus, drawers, sheets
  "pill-radius": "9999px", // fully-rounded/pill shapes — tags, badges, radius="full"
};
const SPACING_DEFAULTS = {
  // Vertical gap below a stacked form field (input, select, textarea, …). Doubles as the
  // room a field reserves for its validation/clear message. Set `:root { --loomi-field-spacing: 0 }`
  // to own spacing yourself via a flex/grid `gap` container.
  "field-spacing": "1rem",
};
const dimensionLines = Object.entries({ ...RADIUS_DEFAULTS, ...SPACING_DEFAULTS })
  .map(([name, value]) => `  --_${prefix}-${name}-default: ${value};`)
  .join("\n");

const tokensCss = expandSemanticRefs(
  `/* Generated by @loomidev/theme — do not edit by hand. */
:host {
  /* Base tokens. The font is a PRIVATE default like the palette, so
     :root { --${prefix}-font-sans: Inter, sans-serif; } inherits in. */
  --_${prefix}-font-sans-default: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    Helvetica, Arial, sans-serif;
  --${prefix}-white: #ffffff;
  font-family: var(--${prefix}-font-sans, var(--_${prefix}-font-sans-default));

  /* Private default values for each palette slot. Override the PUBLIC slot from your
     page instead, e.g. :root { ${pub("primary", 600)}: #16a34a; } (no build, no Tailwind).
     Public slots are intentionally NOT declared here so :root overrides inherit in. */
${tokenLines.join("\n")}

  /* Semantic surface/text tokens (light mode defaults) — see comment above. */
${hostSurfaceLines(SEMANTIC_LIGHT, `var(--${prefix}-white)`)}

  /* Dimension tokens (corner radius + field spacing). Private defaults only — the public
     --${prefix}-* slots stay undeclared so :root overrides inherit in. */
${dimensionLines}
}

/* Minimal, Shadow-DOM-scoped reset so components render predictably. */
*,
*::before,
*::after {
  box-sizing: border-box;
}
`,
  prefix,
);

// Set on `.dark` and every light-DOM element under it, not on `.dark` alone, so each
// value resolves on the element that uses it. A component under a section with its own
// --loomi-primary-* still gets that primary in its dark focus ring. Only the semantic
// aliases change; the --loomi-gray-* tokens (and any other color) are untouched, so a
// per-instance accentVars() color renders the same in both modes. The literal fallback
// covers elements with no private default in scope (anything that isn't a component).
const grayDoc = (shade) =>
  `var(${pub("gray", shade)}, var(${priv("gray", shade)}, ${defaultFor("gray", shade)}))`;
const primaryDoc = (shade) =>
  `var(${pub("primary", shade)}, var(${priv("primary", shade)}, ${defaultFor("primary", shade)}))`;
const SEMANTIC_DARK_DOC = {
  surface: grayDoc(800),
  "surface-border": grayDoc(700),
  "surface-border-subtle": grayDoc(700),
  "surface-hover": grayDoc(700),
  "surface-hover-primary": primaryDoc(600),
  "surface-muted": grayDoc(900),
  "focus-ring": `color-mix(in srgb, ${primaryDoc(500)} 40%, transparent)`,
  "focus-ring-color": primaryDoc(500),
  text: grayDoc(100),
  "text-on-primary": `var(--${prefix}-white, #ffffff)`,
  "text-secondary": grayDoc(200),
  "text-muted": grayDoc(300),
  "text-faint": grayDoc(400),
};
for (const name of Object.keys(SEMANTIC_DARK)) {
  if (!(name in SEMANTIC_DARK_DOC)) throw new Error(`SEMANTIC_DARK_DOC is missing "${name}"`);
}
// Dark-only slots, with no light value or public name: a component writes its light colour as
// the fallback, `var(--_loomi-dark-text-primary, var(--loomi-primary-600))`, so light mode
// never changes. A 600 shade is too dark to read as text on a dark surface, and a 50 shade
// glares as a background.
//   text-primary, text-error  coloured text and icons on a surface
//   selected                  background of the current or chosen item
//   accent-lift, accent-tint  the same two for a per-instance `color` (see accentVars in core)
const errorDoc = `var(${pub("error", 600)}, var(${priv("error", 600)}, ${defaultFor("error", 600)}))`;
const DARK_ONLY = {
  "text-primary": `color-mix(in oklab, ${primaryDoc(600)} 45%, white)`,
  "text-error": `color-mix(in oklab, ${errorDoc} 45%, white)`,
  selected: `color-mix(in oklab, ${primaryDoc(600)} 35%, ${grayDoc(800)})`,
  "accent-lift": "55%",
  "accent-tint": "100%",
};
const darkDocumentCss = `/* @loomidev/theme dark mode (see darkDocumentCss in build-tokens.mjs). */
:where(.dark, .dark *) {
${Object.entries({ ...SEMANTIC_DARK_DOC, ...DARK_ONLY })
  .map(([name, value]) => `  ${darkSlot(name)}: ${value};`)
  .join("\n")}
}
`;

// Page tokens for the app's own CSS. Inside components the semantic tokens resolve on each
// :host, but page CSS outside any component had nothing dark-aware to read, so apps reached
// for raw ramp steps (`--loomi-gray-600`) that stay dark-on-dark in dark mode. These get
// their own `--loomi-page-*` names on purpose: declaring the component-facing names
// (`--loomi-text`) here would fix their value at <html>, and a colour overridden on one
// section would no longer reach the components inside it. Declared on :root and on every
// `.dark` element at zero specificity, so a `.dark` container gets its dark values and an
// app's own `:root { --loomi-page-text: ... }` still wins.
// Light fallbacks skip the private `-default` step (only defaults.css declares it on the page)
// to keep this CSS small: it ships inside every component bundle.
const grayPage = (shade) => `var(${pub("gray", shade)}, ${defaultFor("gray", shade)})`;
const PAGE_TOKENS = {
  surface: ["surface", `var(--${prefix}-white, #ffffff)`],
  "surface-muted": ["surface-muted", grayPage(50)],
  border: ["surface-border", grayPage(200)],
  "border-subtle": ["surface-border-subtle", grayPage(100)],
  text: ["text", grayPage(900)],
  "text-secondary": ["text-secondary", grayPage(700)],
  "text-muted": ["text-muted", grayPage(600)],
  "text-faint": ["text-faint", grayPage(500)],
};
const pageTokensCss = `:where(:root, .dark) {
${Object.entries(PAGE_TOKENS)
  .map(([name, [slot, light]]) => `  --${prefix}-page-${name}: var(${darkSlot(slot)}, ${light});`)
  .join("\n")}
}
`;

// Both sheets ship inside every component's bundle, so drop comments and spare whitespace.
const minify = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,])\s*/g, "$1")
    .replace(/: /g, ":")
    .trim();

const tokensTs = `// Generated by @loomidev/theme — do not edit by hand. Run \`pnpm build\` to regenerate.
import { unsafeCSS } from "lit";

/**
 * Shared loomi design tokens as a Lit \`CSSResult\`.
 *
 * Add this first in a component's \`static styles\` so every \`var(--loomi-*)\`
 * reference resolves inside the Shadow DOM. Consumers override any slot from
 * their own page CSS (e.g. \`:root { --loomi-primary-600: #16a34a; }\`); custom
 * properties inherit through the shadow boundary, so no rebuild is needed.
 */
export const themeStyles = unsafeCSS(${JSON.stringify(minify(tokensCss))});

/**
 * Page-level dark-mode values for the semantic tokens. @loomidev/core adds this to the
 * document once; you only need it yourself if you render components without core.
 *
 * Flips when any ancestor (typically <html>) has class="dark", which is what
 * @loomidev/theme-switcher's applyLoomiTheme() toggles.
 */
export const darkDocumentCss = ${JSON.stringify(minify(darkDocumentCss + pageTokensCss))};
`;

mkdirSync(resolve(pkgRoot, "src/generated"), { recursive: true });
writeFileSync(resolve(pkgRoot, "src/generated/tokens.css.ts"), tokensTs);

// --- typed palette consts (so TS never imports the root JSON across rootDir) ---
const paletteTs = `// Generated by @loomidev/theme — do not edit by hand. Run \`pnpm build\` to regenerate.
export const LOOMI_COLORS = ${JSON.stringify(colors)} as const;
export const LOOMI_SHADES = ${JSON.stringify(shades)} as const;
export type LoomiColor = (typeof LOOMI_COLORS)[number];
export type LoomiShade = (typeof LOOMI_SHADES)[number];
`;
writeFileSync(resolve(pkgRoot, "src/generated/palette.gen.ts"), paletteTs);

// --- 2. Tailwind color mapping (no hex; maps utilities onto --loomi-* slots) ---
const mapLines = [];
for (const color of colors) {
  for (const shade of shades) {
    mapLines.push(
      `  --color-${color}-${shade}: var(${pub(color, shade)}, var(${priv(color, shade)}));`,
    );
  }
}

// Page-level copy of the private defaults. themeStyles declares them on each component's
// :host, which page CSS can't see, so a page using the colour mapping below (or
// referencing --_loomi-*-default itself) gets them from :root instead.
const pageDefaultsCss = `:root {
${tokenLines.join("\n")}
${surfaceLines(SEMANTIC_LIGHT, `var(--${prefix}-white, #ffffff)`)}
${dimensionLines}
}

.dark {
${surfaceLines(SEMANTIC_DARK, gray(800))}
}
`;

const defaultsCss = `/* Generated by @loomidev/theme — do not edit by hand.
 *
 * The default value behind every --loomi-* slot, on :root, for page CSS that wants to
 * use them: \`color: var(--loomi-gray-600, var(--_loomi-gray-600-default))\`.
 * Components carry their own copy; this file is only for the page. Override the public
 * --loomi-* slots, never these.
 */
${pageDefaultsCss}
${darkDocumentCss}
${pageTokensCss}`;

writeFileSync(resolve(pkgRoot, "src/defaults.css"), defaultsCss);

// --- 3. ramps from one brand color per palette name ---
const rampValue = (color, shade) => {
  const brand = `var(--${prefix}-${color})`;
  for (const end of ["white", "black"]) {
    const share = palette.ramp[end][shade];
    if (share) return `color-mix(in oklab, ${brand} ${share}%, ${end})`;
  }
  return brand;
};
const rampsCss = `/* Generated by @loomidev/theme — do not edit by hand.
 *
 * Derives all ${shades.length} shades of a palette color from one brand color:
 *
 *   :root { --${prefix}-primary: #0e7c66; }
 *
 * The brand color becomes shade 600, the one solid buttons use. Colors you don't set keep
 * their built-in shades, and a shade you set yourself on :root wins over the derived one.
 */
:where(:root) {
${colors.flatMap((color) => shades.map((shade) => `  ${pub(color, shade)}: ${rampValue(color, shade)};`)).join("\n")}
}
`;
writeFileSync(resolve(pkgRoot, "src/ramps.css"), rampsCss);

const colorsCss = `/* Generated by @loomidev/theme — do not edit by hand.
 *
 * Tailwind color mapping for authoring loomi components. Using \`@theme inline\`
 * means the value is substituted directly into generated utilities
 * (\`.bg-primary-600 { background-color: var(--loomi-primary-600, var(--_loomi-primary-600-default)) }\`)
 * and Tailwind does NOT emit its own \`--color-*\` variables. The public \`--loomi-*\`
 * slot is the override hook; the private \`--_loomi-*-default\` slot supplies the
 * default. Inside components themeStyles declares it; for page CSS this file declares
 * it on :root below, so utilities such as \`border-gray-200\` work on the page too.
 */
@theme inline {
${mapLines.join("\n")}
}

${pageDefaultsCss}`;

writeFileSync(resolve(pkgRoot, "src/tailwind-colors.css"), colorsCss);

console.log(
  `[@loomidev/theme] generated ${colors.length} colors x ${shades.length} shades ` +
    `(${tokenLines.length} token slots).`,
);
