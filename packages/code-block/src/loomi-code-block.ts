import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { styleMap } from "lit/directives/style-map.js";
import { LoomiElement, booleanAttribute, loomiStyles, loomiT } from "@loomidev/core";
import "@loomidev/clipboard";
import type {
  LoomiClipboardCopiedDetail,
  LoomiClipboardCopyErrorDetail,
} from "@loomidev/clipboard";
import {
  codeLanguageLabel,
  splitTokenLines,
  tokenizeCode,
  type LoomiCodeToken,
} from "./tokenizer.js";
import { componentStyles } from "./generated/styles.css.js";

/**
 * Splits code into tokens, in place of the built-in highlighting. Return nothing to leave a
 * language to the built-in highlighting.
 */
export type LoomiCodeHighlighter = (
  code: string,
  language: string,
) =>
  | readonly LoomiCodeToken[]
  | null
  | undefined
  | Promise<readonly LoomiCodeToken[] | null | undefined>;

/** Event map for `<loomi-code-block>`. Both events come from the copy button. */
export interface LoomiCodeBlockEventMap {
  "loomi-copied": CustomEvent<LoomiClipboardCopiedDetail>;
  "loomi-copy-error": CustomEvent<LoomiClipboardCopyErrorDetail>;
}

/** The line numbers named by a list such as `"2,4-6"`, up to `lineCount`. */
function parseLines(value: string, lineCount: number): Set<number> {
  const lines = new Set<number>();
  for (const part of (value ?? "").split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);
    if (!match) continue;
    const [from, to] = [Number(match[1]), Number(match[2] ?? match[1])].sort((a, b) => a - b);
    for (let line = Math.max(from, 1); line <= Math.min(to, lineCount); line++) lines.add(line);
  }
  return lines;
}

/**
 * Tidies code written between the tags: drops the blank lines around it and the indentation
 * it only has because of where it sits in the page.
 */
function dedent(text: string): string {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  // Text on the same line as the opening tag has no indentation to measure.
  const inline = lines[0].trim() !== "";
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();

  let indent: string | undefined;
  for (const line of inline ? lines.slice(1) : lines) {
    if (!line.trim()) continue;
    const own = /^[ \t]*/.exec(line)![0];
    if (indent === undefined) indent = own;
    while (!own.startsWith(indent)) indent = indent.slice(0, -1);
  }
  return lines
    .map((line) => (indent && line.startsWith(indent) ? line.slice(indent.length) : line))
    .join("\n");
}

/**
 * `<loomi-code-block>` — displays source code with syntax highlighting.
 *
 * @slot - The code to show, as text. `<` and `&` have to be escaped, as in any HTML, or put
 *   the code in a `<script type="text/plain">`. Ignored when `code` is set.
 * @fires loomi-copied - `detail: { value }` after the code is copied.
 * @fires loomi-copy-error - `detail: { value, error }` when copying fails.
 * @csspart header - The bar holding the filename, language and copy button.
 * @csspart code - The scrolling `<pre>` around the code.
 * @cssprop --loomi-code-font - Font of the code.
 * @cssprop --loomi-code-font-size - Text size of the code.
 * @cssprop --loomi-code-bg - Background behind the code.
 * @cssprop --loomi-code-text - Color of code with no token color of its own.
 * @cssprop --loomi-code-highlight-bg - Background of the lines in `highlight-lines`.
 * @cssprop --loomi-code-line-number - Color of the line numbers.
 * @cssprop --loomi-code-comment - Color of comments.
 * @cssprop --loomi-code-keyword - Color of keywords.
 * @cssprop --loomi-code-string - Color of strings.
 * @cssprop --loomi-code-number - Color of numbers and booleans.
 * @cssprop --loomi-code-function - Color of function names.
 * @cssprop --loomi-code-type - Color of class and type names.
 * @cssprop --loomi-code-tag - Color of tags and variables.
 * @cssprop --loomi-code-property - Color of properties and attribute names.
 * @cssprop --loomi-code-punctuation - Color of punctuation and operators.
 */
@customElement("loomi-code-block")
export class LoomiCodeBlock extends LoomiElement {
  static override styles = loomiStyles(componentStyles);

  /** The code to show. Falls back to the text between the tags. */
  @property() code = "";

  /** Language to highlight, such as `js` or `html`. Any other name is shown as plain text. */
  @property() language = "";

  /** Filename or short title shown in the header. */
  @property() filename = "";

  /** Accessible name of the code. Defaults to the filename or language. */
  @property() label = "";

  /** Number every line. */
  @property({ attribute: "line-numbers", converter: booleanAttribute, reflect: true })
  lineNumbers = false;

  /** Lines to draw attention to, such as `2,4-6`. */
  @property({ attribute: "highlight-lines" }) highlightLines = "";

  /** Wrap long lines instead of scrolling sideways. */
  @property({ converter: booleanAttribute, reflect: true }) wrap = false;

  /** Show the copy button. */
  @property({ attribute: "show-copy", converter: booleanAttribute }) showCopy = true;

  /** Show the language name in the header. */
  @property({ attribute: "show-language", converter: booleanAttribute }) showLanguage = true;

  /** Locale for the built-in text. */
  @property() locale = "";

  /** Replaces the built-in highlighting, for example with Prism or Shiki. */
  @property({ attribute: false }) highlighter?: LoomiCodeHighlighter;

  @state() private slottedCode = "";
  @state() private scrolls = false;
  /** What an asynchronous `highlighter` came back with. */
  @state() private resolvedTokens?: readonly LoomiCodeToken[];

  @query("pre") private pre?: HTMLPreElement;

  private lines: LoomiCodeToken[][] = [];
  private highlightRun = 0;
  private contentObserver?: MutationObserver;
  private resizeObserver?: ResizeObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    // Not `slotchange`: it says nothing when a framework edits the text node in place.
    this.contentObserver ??= new MutationObserver(() => this.readSlottedCode());
    this.contentObserver.observe(this, { childList: true, characterData: true, subtree: true });
    if (this.hasUpdated) {
      this.readSlottedCode();
      this.observeSize();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.contentObserver?.disconnect();
    this.resizeObserver?.disconnect();
  }

  /** The code being shown, which is also what the copy button copies. */
  private get source(): string {
    const code = String(this.code ?? "");
    return code ? code.replace(/\r\n?/g, "\n").replace(/\n$/, "") : this.slottedCode;
  }

  private readSlottedCode(): void {
    this.slottedCode = dedent(this.textContent ?? "");
  }

  protected override willUpdate(changed: PropertyValues): void {
    const inputs = ["code", "slottedCode", "language", "highlighter"];
    const inputsChanged = inputs.some((name) => changed.has(name));
    if (!inputsChanged && !changed.has("resolvedTokens")) return;

    const { source } = this;
    if (inputsChanged) this.resolvedTokens = undefined;
    const tokens =
      this.resolvedTokens ??
      (inputsChanged ? this.runHighlighter(source) : undefined) ??
      tokenizeCode(source, this.language ?? "");
    this.lines = source ? splitTokenLines(tokens) : [];
  }

  /** Calls `highlighter`. Tokens that come later replace the built-in ones when they arrive. */
  private runHighlighter(source: string): readonly LoomiCodeToken[] | null | undefined {
    const run = ++this.highlightRun;
    if (!this.highlighter || !source) return undefined;
    const failed = (error: unknown): undefined => {
      console.error("<loomi-code-block> highlighter failed:", error);
    };
    try {
      const result = this.highlighter(source, this.language ?? "");
      if (!(result instanceof Promise)) return result;
      result.then((tokens) => {
        if (run === this.highlightRun) this.resolvedTokens = tokens ?? undefined;
      }, failed);
      return undefined;
    } catch (error) {
      return failed(error);
    }
  }

  protected override firstUpdated(): void {
    // After the first render rather than before it, so that render matches the server's,
    // which can't see the text between the tags.
    this.readSlottedCode();
    this.observeSize();
  }

  protected override updated(): void {
    this.measure();
  }

  private observeSize(): void {
    if (typeof ResizeObserver === "undefined" || !this.pre) return;
    this.resizeObserver ??= new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(this.pre);
  }

  /** Keyboard users need to reach the code only when there is something to scroll to. */
  private measure(): void {
    const { pre } = this;
    if (!pre) return;
    this.scrolls = pre.scrollWidth > pre.clientWidth + 1 || pre.scrollHeight > pre.clientHeight + 1;
  }

  private renderHeader(language: string): TemplateResult | typeof nothing {
    const shownLanguage = this.showLanguage ? language : "";
    if (!this.filename && !shownLanguage && !this.showCopy) return nothing;
    return html`<div class="loomi-code-header" part="header">
      <span class="loomi-code-filename">${this.filename}</span>
      ${shownLanguage ? html`<span class="loomi-code-language">${shownLanguage}</span>` : nothing}
      ${
        this.showCopy
          ? html`<loomi-clipboard
            .value=${this.source}
            copy-label=${loomiT("codeBlock.copy", {}, this.locale)}
            copied-label=${loomiT("codeBlock.copied", {}, this.locale)}
          ></loomi-clipboard>`
          : nothing
      }
    </div>`;
  }

  // On one line: whitespace inside <pre> would show.
  private renderLine(tokens: LoomiCodeToken[], number: number, marked: boolean): TemplateResult {
    const change = /^(?:inserted|deleted)$/.exec(tokens[0]?.type ?? "");
    return html`<span class="loomi-code-line ${change ? `is-${change[0]}` : ""} ${marked ? "is-highlighted" : ""}" data-line=${number}>${tokens.map(
      ({ text, type, color }) =>
        type || color
          ? html`<span class="tok ${type ?? ""}" style=${color ? styleMap({ color }) : nothing}>${text}</span>`
          : text,
    )}${"\n"}</span>`;
  }

  override render(): TemplateResult {
    const language = codeLanguageLabel(this.language ?? "");
    const marked = parseLines(this.highlightLines, this.lines.length);
    const name = this.filename || language;
    const label =
      this.label ||
      (name
        ? loomiT("codeBlock.labelFor", { name }, this.locale)
        : loomiT("codeBlock.label", {}, this.locale));
    const digits = String(this.lines.length).length;

    return html`${this.renderHeader(language)}<pre
        part="code"
        dir="ltr"
        translate="no"
        role="group"
        aria-label=${label}
        tabindex=${this.scrolls ? "0" : nothing}
        style=${`--_loomi-code-digits:${digits}`}
      ><code>${
        this.lines.length
          ? this.lines.map((line, index) => this.renderLine(line, index + 1, marked.has(index + 1)))
          : html`<slot></slot>`
      }</code></pre>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-code-block": LoomiCodeBlock;
  }
}
