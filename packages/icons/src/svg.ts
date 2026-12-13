// `@loomidev/icons/svg` — Heroicons as plain SVG strings, for build steps, server
// templates and frameworks that only want the markup. Holds both full sets, so import it
// where the bundle size doesn't matter (Node) and use `@loomidev/icons/svg/heroicons/…svg`
// or a `<loomi-icon>` in the browser.
import HEROICON_MARKUP from "./heroicons/markup.js";
import { canonicalLoomiIconName, type LoomiIconVariant } from "./heroicons.js";

const escapeAttribute = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const ATTRIBUTE_NAME = /^[A-Za-z_:][\w:.-]*$/;

/**
 * A Heroicon's complete `<svg>` element as a string, or `undefined` for an unknown name.
 * A `solid` request for an icon with no solid version returns its outline icon.
 *
 * `attributes` are added to the `<svg>`, over the defaults; `null` removes one. The icon is
 * `aria-hidden` unless you pass an `aria-label`.
 *
 * ```js
 * loomiIconSvg("map-pin", "outline", { class: "icon", width: 20, height: 20 });
 * ```
 */
export function loomiIconSvg(
  name: string,
  variant: LoomiIconVariant = "outline",
  attributes: Record<string, string | number | null> = {},
): string | undefined {
  const find = (v: LoomiIconVariant): string | undefined => {
    const set = HEROICON_MARKUP[v];
    const key = Object.hasOwn(set, name) ? name : canonicalLoomiIconName(name);
    return Object.hasOwn(set, key) ? set[key] : undefined;
  };
  let resolved: LoomiIconVariant = variant === "solid" ? "solid" : "outline";
  let markup = find(resolved);
  if (markup === undefined && resolved === "solid") {
    resolved = "outline";
    markup = find(resolved);
  }
  if (markup === undefined) return undefined;

  const merged: Record<string, string | number | null> = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    ...(resolved === "solid"
      ? { fill: "currentColor" }
      : { fill: "none", stroke: "currentColor", "stroke-width": "1.5" }),
    ...(attributes["aria-label"] ? { role: "img" } : { "aria-hidden": "true" }),
    ...attributes,
  };
  const rendered = Object.entries(merged)
    .filter(([key, value]) => value !== null && ATTRIBUTE_NAME.test(key))
    .map(([key, value]) => ` ${key}="${escapeAttribute(String(value))}"`)
    .join("");
  return `<svg${rendered}>${markup}</svg>`;
}
