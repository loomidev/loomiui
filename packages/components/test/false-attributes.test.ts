import { expect } from "@open-wc/testing";
import type { LitElement } from "lit";
import "../dist/index.js";
import { CASES } from "./component-cases.js";

/**
 * `:host([active])` matches `active="false"`. So once an on/off attribute is changed to
 * `"false"`, either the attribute has to go (reflected properties) or the selector has to
 * leave that value out. This checks every attribute that a component's own styles look for.
 */
type Element_ = LitElement & Record<PropertyKey, unknown>;

/** Every `:host(…)` argument in the element's styles, parentheses balanced. */
const hostSelectors = (ctor: typeof LitElement): string[] => {
  const css = ctor.elementStyles
    .flatMap((style) => [...(style instanceof CSSStyleSheet ? style : style.styleSheet!).cssRules])
    .map((rule) => rule.cssText)
    .join("\n");
  const found: string[] = [];
  for (let at = css.indexOf(":host("); at !== -1; at = css.indexOf(":host(", at + 1)) {
    let depth = 0;
    let end = at + 5;
    do {
      if (css[end] === "(") depth++;
      if (css[end] === ")") depth--;
      end++;
    } while (depth > 0 && end < css.length);
    found.push(css.slice(at, end));
  }
  return found;
};

/** On/off attributes the styles match by presence alone, with their property. */
const presenceAttributes = (ctor: typeof LitElement): Map<string, PropertyKey> => {
  const booleans = new Map<string, PropertyKey>();
  for (const [key, options] of ctor.elementProperties) {
    const converter = options.converter;
    if (typeof converter !== "object" || options.attribute === false) continue;
    if (converter.fromAttribute?.("", options.type) !== true) continue;
    if (converter.fromAttribute?.("false", options.type) !== false) continue;
    booleans.set(
      typeof options.attribute === "string" ? options.attribute : String(key).toLowerCase(),
      key,
    );
  }
  const used = new Map<string, PropertyKey>();
  for (const selector of hostSelectors(ctor)) {
    for (const [attribute, key] of booleans) {
      if (
        selector.includes(`[${attribute}]`) &&
        !selector.includes(`:not([${attribute}="false"]`)
      ) {
        used.set(attribute, key);
      }
    }
  }
  return used;
};

describe('on/off attributes changed to "false"', () => {
  it("no longer match the component's own styles", async () => {
    const seen = new Set<string>();
    const stuck: string[] = [];
    for (const [tag] of CASES as Array<[string, string | null]>) {
      const ctor = customElements.get(tag) as typeof LitElement | undefined;
      if (!ctor?.elementProperties) continue;
      for (const [attribute, key] of presenceAttributes(ctor)) {
        const el = document.createElement(tag) as Element_;
        document.body.append(el);
        await el.updateComplete;
        el.setAttribute(attribute, "");
        await el.updateComplete;
        el.setAttribute(attribute, "false");
        await el.updateComplete;
        seen.add(`${tag}[${attribute}]`);
        if (el.hasAttribute(attribute) || el[key] !== false) stuck.push(`${tag}[${attribute}]`);
        el.remove();
      }
    }
    expect([...seen]).to.include.members([
      "loomi-side-nav-item[active]",
      "loomi-navbar[sticky]",
      "loomi-input[invalid]",
    ]);
    expect(stuck).to.deep.equal([]);
  });
});
