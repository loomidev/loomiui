#!/usr/bin/env node
// `loomi theme --primary #0E7C66` prints the palette shades derived from one brand color.
// Same recipe as src/ramps.css, as static hex values.
import { readFileSync } from "node:fs";

const palette = JSON.parse(readFileSync(new URL("../palette.json", import.meta.url), "utf8"));
const { colors, shades, prefix, ramp } = palette;

const USAGE = `Usage: loomi theme --<color> <hex> [--<color> <hex> …] [--selector <css>]

  Colors: ${colors.join(", ")}

  loomi theme --primary "#0E7C66" --secondary "#C2410C" > theme.css
`;

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function parseHex(value) {
  let hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value ?? "")?.[1];
  if (!hex) return null;
  if (hex.length === 3) hex = [...hex].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
}

const toHex = (rgb) =>
  "#" +
  rgb
    .map((c) =>
      Math.round(fromLinear(Math.min(1, Math.max(0, c))) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

function toOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function shadeOf(brand, shade) {
  const lab = toOklab(brand);
  for (const [end, lightness] of [
    ["white", 1],
    ["black", 0],
  ]) {
    const share = ramp[end][shade];
    if (!share) continue;
    const t = share / 100;
    return toHex(fromOklab([lab[0] * t + lightness * (1 - t), lab[1] * t, lab[2] * t]));
  }
  return toHex(brand);
}

function fail(message) {
  process.stderr.write(`${message}\n\n${USAGE}`);
  process.exit(1);
}

const [command, ...args] = process.argv.slice(2);
if (!command || command === "--help" || command === "-h" || args.includes("--help")) {
  process.stdout.write(USAGE);
  process.exit(0);
}
if (command !== "theme") fail(`Unknown command "${command}".`);

let selector = ":root";
const brands = [];
for (let i = 0; i < args.length; i += 1) {
  const [flag, inline] = args[i].split(/=(.*)/s);
  const value = inline ?? args[(i += 1)];
  const name = flag.replace(/^--/, "");
  if (name === "selector" && value) {
    selector = value;
    continue;
  }
  if (!flag.startsWith("--") || !colors.includes(name)) fail(`Unknown option "${flag}".`);
  const brand = parseHex(value);
  // An unquoted # starts a comment in most shells, so the value can arrive empty.
  if (!brand) fail(`--${name} needs a hex color in quotes, such as "#0E7C66".`);
  brands.push([name, brand]);
}
if (!brands.length) fail("Give at least one color.");

const lines = brands.flatMap(([name, brand]) =>
  shades.map((shade) => `  --${prefix}-${name}-${shade}: ${shadeOf(brand, shade)};`),
);
for (const [name, brand] of brands) {
  const ratio = 1.05 / (luminance(brand) + 0.05);
  if (ratio >= 4.5) continue;
  process.stderr.write(
    `Note: white text on --${prefix}-${name}-600 has a contrast of ${ratio.toFixed(1)}:1, below the 4.5:1 that WCAG AA asks for.` +
      (name === "primary" ? ` Use a darker color, or set --${prefix}-text-on-primary.` : "") +
      "\n",
  );
}
process.stdout.write(`${selector} {\n${lines.join("\n")}\n}\n`);
