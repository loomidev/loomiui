import { isServer } from "lit";
import { formatCellValue } from "./grid-utils.js";
import type { DataGridRecord } from "./types.js";

const PLACEHOLDER = /\{([\w.-]+)\}/g;
const URL_ATTRIBUTES = new Set(["href", "src", "action", "formaction", "xlink:href"]);

interface StampedCell {
  template: HTMLTemplateElement;
  /** The substituted values, so a cell is rebuilt only when one of them changes. */
  stamp: string;
  node: HTMLElement;
}

/**
 * Renders a column from a `<template slot="cell-KEY">` child of the grid, so a page can
 * customize cells in plain HTML with no template library:
 *
 * ```html
 * <loomi-data-grid>
 *   <template slot="cell-status"><loomi-tag label="{value}"></loomi-tag></template>
 * </loomi-data-grid>
 * ```
 *
 * `{value}` is the cell's (formatted) value and `{other_key}` any other field of the row.
 * Values are written into text and attributes of the cloned nodes, never parsed as HTML.
 */
export class CellTemplateCache {
  private cells = new WeakMap<DataGridRecord, Map<string, StampedCell>>();

  constructor(private readonly host: HTMLElement) {}

  stamp(row: DataGridRecord, key: string, value: string): Node | undefined {
    // The grid's light DOM isn't readable while server rendering; hydration fills it in.
    if (isServer) return undefined;
    const template = [...this.host.children].find(
      (child): child is HTMLTemplateElement =>
        child instanceof HTMLTemplateElement && child.slot === `cell-${key}`,
    );
    if (!template) return undefined;

    const read = (name: string) => (name === "value" ? value : formatCellValue(row[name]));
    const names = new Set([...template.innerHTML.matchAll(PLACEHOLDER)].map((match) => match[1]));
    const stamp = JSON.stringify([template.innerHTML, [...names].map(read)]);

    let byKey = this.cells.get(row);
    if (!byKey) this.cells.set(row, (byKey = new Map()));
    const cached = byKey.get(key);
    if (cached && cached.template === template && cached.stamp === stamp) return cached.node;

    // One wrapper node, so the same cell can be moved between renders as a unit.
    const node = document.createElement("span");
    node.className = "cell-template";
    node.append(document.importNode(template.content, true));
    fillPlaceholders(node, read);
    byKey.set(key, { template, stamp, node });
    return node;
  }
}

function fillPlaceholders(root: HTMLElement, read: (name: string) => string): void {
  const fill = (text: string) => text.replace(PLACEHOLDER, (_, name: string) => read(name));
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node instanceof Text) {
      if (node.data.includes("{")) node.data = fill(node.data);
      continue;
    }
    const element = node as Element;
    for (const attribute of [...element.attributes]) {
      if (!attribute.value.includes("{")) continue;
      // These hold code or markup, where a filled-in value could break out and run.
      if (/^(on|srcdoc$)/i.test(attribute.name)) {
        element.removeAttribute(attribute.name);
        continue;
      }
      const next = fill(attribute.value);
      // Row data must not be able to turn a link into script.
      const scheme = [...next].filter((character) => character > " ").join("");
      if (URL_ATTRIBUTES.has(attribute.name) && /^(javascript|data|vbscript):/i.test(scheme)) {
        element.removeAttribute(attribute.name);
      } else {
        element.setAttribute(attribute.name, next);
      }
    }
  }
}
