import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { render } from "@lit-labs/ssr";
import { collectResultSync } from "@lit-labs/ssr/lib/render-result.js";
import { html } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { parse, type DefaultTreeAdapterMap } from "parse5";

type Node = DefaultTreeAdapterMap["node"];
type Element = DefaultTreeAdapterMap["element"];

export interface RenderLoomiOptions {
  /**
   * `true` (the default) declares the palette once in the page instead of inside every
   * element. `false` leaves each element's styles self-contained.
   */
  shareTokens?: boolean;
  /**
   * Moves component styles out of the page. Called with each distinct stylesheet; store it and
   * return the URL it will be served from. `name` is a content hash, safe to cache forever.
   *
   * ```js
   * stylesheet: (css, name) => {
   *   writeFileSync(`public/loomi/${name}.css`, css);
   *   return `/loomi/${name}.css`;
   * }
   * ```
   */
  stylesheet?: (css: string, name: string) => string;
  /** Called with the name of each `<loomi-*>` tag left as it was, and why. Warns by default. */
  onSkip?: (tag: string, reason: string) => void;
}

interface Range {
  start: number;
  end: number;
}

const TOKENS_ATTRIBUTE = "data-loomi-tokens";

/** The page-level palette and dimension defaults: those that don't refer to another token. */
const pageTokens: ReadonlyMap<string, string> = (() => {
  const path = createRequire(import.meta.url).resolve("@loomidev/theme/defaults.css");
  const root = /:root\s*\{([^}]*)\}/.exec(readFileSync(path, "utf8"))?.[1] ?? "";
  const tokens = new Map<string, string>();
  for (const [, name, value] of root.matchAll(/(--_loomi-[\w-]+)\s*:\s*([^;]+);/g)) {
    // Tokens built from others stay in each element, so a palette overridden on part of the
    // page still reaches the surfaces and text inside it.
    if (!value.includes("var(")) tokens.set(name, value.trim());
  }
  return tokens;
})();

const tokensStyle = `<style ${TOKENS_ATTRIBUTE}>:root{${[...pageTokens]
  .map(([name, value]) => `${name}:${value}`)
  .join(";")}}</style>`;

function childrenOf(node: Node): Node[] {
  if (node.nodeName === "template") {
    return (node as DefaultTreeAdapterMap["template"]).content.childNodes;
  }
  return "childNodes" in node ? node.childNodes : [];
}

const isServerRendered = (element: Element): boolean =>
  element.childNodes.some(
    (child) =>
      child.nodeName === "template" &&
      (child as Element).attrs.some((attr) => attr.name === "shadowrootmode"),
  );

const warned = new Set<string>();
function warnOnce(tag: string, reason: string): void {
  if (warned.has(tag)) return;
  warned.add(tag);
  console.warn(`[@loomidev/ssr] <${tag}> was not server-rendered: ${reason}`);
}

/** Finds the outermost `<loomi-*>` elements, and where the `<head>` ends. */
function scan(source: string, onSkip: (tag: string, reason: string) => void) {
  const ranges: Range[] = [];
  let headEnd = -1;
  let hasTokens = false;
  const walk = (node: Node): void => {
    if ("tagName" in node) {
      const { tagName: tag, sourceCodeLocation: location } = node;
      if (tag === "head" && location?.endTag) headEnd = location.endTag.startOffset;
      if (tag === "style" && node.attrs.some((attr) => attr.name === TOKENS_ATTRIBUTE)) {
        hasTokens = true;
      }
      if (tag.startsWith("loomi-") && !isServerRendered(node)) {
        if (!customElements.get(tag)) {
          onSkip(tag, "its component isn't imported on the server.");
        } else if (!location?.endTag) {
          onSkip(tag, `it has no closing </${tag}>.`);
        } else {
          ranges.push({ start: location.startOffset, end: location.endOffset });
          return; // Anything inside is rendered along with it.
        }
      }
    }
    childrenOf(node).forEach(walk);
  };
  walk(parse(source, { sourceCodeLocationInfo: true }));
  return { ranges, headEnd, hasTokens };
}

function renderFragment(fragment: string): string {
  // Lit renders custom elements it meets inside unsafeHTML, nested ones included. The
  // comments around the result mark a template this page doesn't have.
  return collectResultSync(render(html`${unsafeHTML(fragment)}`))
    .replace(/^(?:<!--[^>]*-->)+/, "")
    .replace(/(?:<!--\/lit-part-->|<\?>)+$/, "");
}

const dropPageTokens = (css: string): string =>
  css
    .replace(/(--_loomi-[\w-]+-default)\s*:\s*[^;}]+;?/g, (declaration, name: string) =>
      pageTokens.has(name) ? "" : declaration,
    )
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\n\s*/g, "\n");

/**
 * Server-renders every `<loomi-*>` element in an HTML page or fragment to Declarative Shadow
 * DOM. Import the components you use first; the rest of the markup is returned untouched.
 *
 * ```js
 * import "@loomidev/components/button";
 * import { renderLoomiInHtml } from "@loomidev/ssr";
 *
 * const page = renderLoomiInHtml("<loomi-button>Save</loomi-button>");
 * ```
 */
export function renderLoomiInHtml(source: string, options: RenderLoomiOptions = {}): string {
  if (!/<loomi-/i.test(source)) return source;
  const { shareTokens = true, stylesheet, onSkip = warnOnce } = options;
  const { ranges, headEnd, hasTokens } = scan(source, onSkip);
  if (ranges.length === 0) return source;

  const hrefs = new Map<string, string>();
  const rewriteStyle = (css: string): string => {
    const own = shareTokens ? dropPageTokens(css) : css;
    if (!stylesheet) return `<style>${own}</style>`;
    let href = hrefs.get(own);
    if (href === undefined) {
      href = stylesheet(own, createHash("sha256").update(own).digest("hex").slice(0, 12));
      hrefs.set(own, href);
    }
    return `<link rel="stylesheet" href="${href.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">`;
  };
  const rewriteStyles = (markup: string): string =>
    shareTokens || stylesheet
      ? // Only the <style> Lit writes first in a shadow root, never one from the page itself.
        markup.replace(
          /(<template shadowroot="[a-z]+" shadowrootmode="[a-z]+"[^>]*>)<style>([\s\S]*?)<\/style>/g,
          (_, open: string, css: string) => open + rewriteStyle(css),
        )
      : markup;

  const tokensAt =
    shareTokens && !hasTokens ? (headEnd >= 0 ? headEnd : ranges[0].start) : undefined;
  let out = "";
  let cursor = 0;
  if (tokensAt !== undefined && tokensAt <= ranges[0].start) {
    out = source.slice(0, tokensAt) + tokensStyle;
    cursor = tokensAt;
  }
  for (const { start, end } of ranges) {
    out += source.slice(cursor, start) + rewriteStyles(renderFragment(source.slice(start, end)));
    cursor = end;
  }
  return out + source.slice(cursor);
}
