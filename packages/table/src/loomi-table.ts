import {
  css,
  html,
  nothing,
  render as litRender,
  svg,
  type PropertyValues,
  type TemplateResult,
  isServer,
} from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { customElement, property, state } from "lit/decorators.js";
import {
  LoomiElement,
  accentVars,
  loomiDefaultText,
  loomiStyles,
  loomiT,
  cssColor,
} from "@loomidev/core";
import { hasLoomiIcon, loomiIcon, provideLoomiIcons, type LoomiIconVariant } from "@loomidev/icons";
import "@loomidev/checkbox/loomi-checkbox.js";
import "@loomidev/input/loomi-input.js";
import "@loomidev/pagination/loomi-pagination.js";
import magnifyingGlassIcon from "@loomidev/icons/heroicons/outline/magnifying-glass.js";
import { componentStyles } from "./generated/styles.css.js";

// This component's own icons ship inline, so they render on first paint and with
// `@loomidev/icons/manual`.
provideLoomiIcons({
  "magnifying-glass": magnifyingGlassIcon,
});

type Row = Record<string, unknown>;

export interface LoomiActionIcon {
  icon: string;
  /** Event name dispatched in the `loomi-action` event detail (defaults to `icon`). */
  name?: string;
  tip?: string;
  color?: string;
  click?: string;
  iconType?: LoomiIconVariant;
  icon_type?: LoomiIconVariant;
  buttonOutline?: boolean;
  button_outline?: boolean;
}

const SORT = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />`;
const DEFAULT_SEARCH_PLACEHOLDER = "Search table below...";
const DEFAULT_ACTIONS_TITLE = "actions";
const DEFAULT_NO_DATA_MESSAGE = "No records to display";
const DEFAULT_TOTAL_LABEL = "Showing :a to :b of :c records";

const booleanConverter = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value !== "false" && value !== "0";
  },
  toAttribute(value: boolean): string {
    return value ? "true" : "false";
  },
};

function csv(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const pageSizeOptionsConverter = {
  fromAttribute: (value: string | null): number[] => csv(value ?? "").map(Number),
  toAttribute: (value: number[]): string => value.join(","),
};

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fillTemplate(template: string, row: Row): string {
  return template.replace(/\{([\w.-]+)\}/g, (_, key: string) => escapeHtml(row[key]));
}

/**
 * A column of `<loomi-table>`, in the same shape `<loomi-data-grid>` takes, so one column
 * list works for both. Grid-only options (resizing, pinning, editing) are ignored here.
 */
export interface LoomiTableColumn {
  key: string;
  /** Heading text. Defaults to `column-aliases`, then the key. */
  label?: string;
  align?: "start" | "center" | "end";
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  /** Overrides the table's `sortable` / `sortable-columns` for this column. */
  sortable?: boolean;
  hidden?: boolean;
  // Method syntax on purpose: a grid's column, typed to its own record, is assignable here.
  /** Display text for the value. Sorting and search still use the raw value. */
  formatter?(value: unknown, row: Record<string, unknown>): string;
  /** Return a DOM `Node`, a string (shown as text unless `html` is set) or a Lit template. */
  cellRenderer?(ctx: {
    value: unknown;
    row: Record<string, unknown>;
    rowIndex: number;
    column: LoomiTableColumn;
  }): unknown;
  /** Treat the string `cellRenderer` returns as HTML. Not sanitized: escape user input yourself. */
  html?: boolean;
}

const cssLength = (value: string | undefined): string =>
  value && /^[\d.]+(px|rem|em|%|ch|vw)$/.test(value.trim()) ? value.trim() : "";

/**
 * `<loomi-table>` — a data table with manual slots, dynamic
 * rows, search, sorting, grouping, selection, checkboxes, pagination, empty states,
 * custom row templates and action icons.
 *
 * @slot header - A `<template>` of heading cells, or `<th>` elements created from script.
 * @slot body - A `<template>` of static `<tr>` rows, for a table authored in HTML.
 * @slot footer - A `<template>` of `<tr>` rows rendered in a `<tfoot>` (totals and the like).
 * @slot styles - A `<template>` holding a `<style>` applied inside the table, for styling
 *   hand-written rows that page CSS can't reach. Authored `part` attributes also pass
 *   through, so `loomi-table::part(status)` styles `<span part="status">` from the page.
 * @csspart row - Every `<tr>` (header, body and footer).
 * @csspart row-link - The link `rowHref` puts in each row's first cell.
 * @csspart header-cell - Every `<th>` in the header.
 * @csspart cell - Every body `<td>`/`<th>`.
 * @csspart footer-cell - Every cell in the footer.
 * @slot row - Optional `<template>` used when `layout="custom"` and `data` is set.
 * @slot - `<tr>` elements created from script, when not using `data`.
 * @csspart scroll - The horizontal scroll box around the `<table>`; a focusable,
 *   labelled `role="region"` while the table overflows it.
 * @csspart page-size - The rows-per-page picker shown with `page-size-options`.
 * @fires loomi-row-click - `detail: { row, id, href? }` when a row is clicked, or activated with Enter or Space while `clickable` or `rowHref` is set. Cancelable: stops `rowHref` navigation.
 * @fires loomi-action - `detail: { name, row, action, click }` when an action icon is clicked.
 * @fires loomi-action-call - `detail: { name, row, action, click, resolvedClick }` for actions whose `click` is a string.
 * @fires loomi-selection-change - `detail: { ids, rows, selectedValue }` when selected rows change.
 * @fires loomi-empty-action - `detail: { action }` when the empty-state button is clicked.
 * @fires loomi-page-change - `detail: { page, pageSize }` when someone changes the page or the rows per page.
 * @cssprop --loomi-table-divider - Colour of the line between rows.
 * @cssprop --loomi-table-heading-bg - Background of the header row.
 * @cssprop --loomi-table-row-tint - Background of striped rows.
 */
@customElement("loomi-table")
export class LoomiTable extends LoomiElement {
  // Adopted sheets sort after any `<style>` in the shadow root, so without a layer the
  // table's own rules would beat equally specific ones from `<template slot="styles">`.
  static override styles = loomiStyles(css`
    @layer loomi-table {
      ${componentStyles}
    }
  `);

  @property() name = "";
  @property({ type: Array }) data: Row[] = [];
  /**
   * The columns to show: keys, or the same `{ key, label, formatter, cellRenderer, … }`
   * objects `<loomi-data-grid>` takes (set as a property; functions can't go in an attribute).
   */
  @property({ type: Array }) columns: (string | LoomiTableColumn)[] = [];
  @property({ attribute: "exclude-columns" }) excludeColumns = "";
  @property({ attribute: "include-columns" }) includeColumns = "";
  @property({ type: Object, attribute: "column-aliases" }) columnAliases: Record<string, string> =
    {};
  @property() layout: "auto" | "custom" = "auto";
  @property({ attribute: "row-template" }) rowTemplate = "";

  @property({ converter: booleanConverter }) striped = false;
  @property({ converter: booleanConverter }) divided = true;
  @property({ attribute: "divider-style" }) dividerStyle: "regular" | "thin" = "regular";
  @property({ converter: booleanConverter, attribute: "has-hover" }) hasHover = false;
  @property({ converter: booleanConverter, attribute: "has-shadow" }) hasShadow = true;
  @property({ converter: booleanConverter, attribute: "has-border" }) hasBorder = false;
  @property({ converter: booleanConverter }) compact = false;
  @property({ converter: booleanConverter }) celled = false;
  @property({ converter: booleanConverter }) transparent = false;
  @property({ converter: booleanConverter }) uppercasing = true;

  @property({ converter: booleanConverter }) searchable = false;
  @property({ attribute: "search-container" }) searchContainer = "";
  @property({ attribute: "search-placeholder" }) searchPlaceholder: string =
    DEFAULT_SEARCH_PLACEHOLDER;
  @property() locale = "";
  @property({ converter: booleanConverter }) sortable = false;
  @property({ attribute: "sortable-columns" }) sortableColumns = "";

  @property({ converter: booleanConverter }) paginated = false;
  @property({ type: Number, attribute: "page-size" }) pageSize = 25;
  /**
   * Choices for a rows-per-page picker beside the pagination; none by default. Attribute
   * form: comma-separated, e.g. `page-size-options="10,25,50"`. The current `page-size` is
   * always included.
   */
  @property({ attribute: "page-size-options", converter: pageSizeOptionsConverter })
  pageSizeOptions: number[] = [];
  @property({ attribute: "pagination-style" }) paginationStyle = "arrows";
  @property({ converter: booleanConverter, attribute: "show-row-numbers" }) showRowNumbers = false;
  @property({ converter: booleanConverter, attribute: "show-total" }) showTotal = true;
  @property({ converter: booleanConverter, attribute: "show-page-number" }) showPageNumber = true;
  @property({ converter: booleanConverter, attribute: "show-total-pages" }) showTotalPages = false;
  @property({ type: Number, attribute: "default-page" }) defaultPage = 1;
  /**
   * The page being shown, starting at 1. Set it to go to a page, for example back to 1 when a
   * filter outside the table changes. It follows the page controls, and setting it doesn't
   * fire `loomi-page-change`.
   */
  @property({ type: Number }) page = 1;
  @property({ type: Number }) limit = 0;
  @property({ attribute: "total-label" }) totalLabel: string = DEFAULT_TOTAL_LABEL;

  @property({ converter: booleanConverter }) selectable = false;
  @property({ converter: booleanConverter }) checkable = false;
  @property({ attribute: "id-key" }) idKey = "id";
  @property({ attribute: "selected-value" }) selectedValue = "";

  @property({ type: Array, attribute: "action-icons" }) actionIcons: LoomiActionIcon[] = [];
  @property({ attribute: "actions-title" }) actionsTitle: string = DEFAULT_ACTIONS_TITLE;
  @property({ attribute: "no-data-message" }) noDataMessage: string = DEFAULT_NO_DATA_MESSAGE;
  @property({ converter: booleanConverter, attribute: "message-as-empty-state" })
  messageAsEmptyState = false;
  @property() image = "empty-state.svg";
  @property() heading = "";
  @property({ attribute: "button-label" }) buttonLabel = "";
  @property({ converter: booleanConverter, attribute: "show-image" }) showImage = true;
  @property({ attribute: "empty-action" }) emptyAction = "";
  @property({ attribute: "group-by" }) groupBy = "";
  /** Makes rows act like buttons: a pointer cursor, a tab stop each, and `loomi-row-click` on Enter or Space as well as a click. */
  @property({ converter: booleanConverter }) clickable = false;
  /**
   * A link for each row, like `<loomi-data-grid>`'s. Rows become focusable and open the link
   * on click or Enter (a new tab with Ctrl/Cmd). `loomi-row-click` carries the `href` first;
   * call `preventDefault()` on it to route client-side instead.
   */
  @property({ attribute: false }) rowHref?: (row: Record<string, unknown>) => string | undefined;
  @property() nonce = "";
  /**
   * Accessible name for the horizontal scroll region, used while the table is wider
   * than its container. Falls back to the host's `title`, then a localized
   * "Scrollable table".
   */
  @property({ attribute: "aria-label" }) accessibilityLabel = "";

  @state() private query = "";
  @state() private sortKey = "";
  @state() private sortDir: "asc" | "desc" = "asc";
  @state() private checked = new Set<string>();
  @state() private initialized = false;
  /** Whether `.loomi-scroll` is currently wider than its box (horizontally scrollable). */
  @state() private overflowing = false;
  private scrollObserver?: ResizeObserver;
  private externalSearchMount?: HTMLDivElement;

  override willUpdate(): void {
    this.page = Math.max(1, Math.floor(Number(this.page)) || 1);
    if (!this.initialized) {
      const selected = this.selectedValue;
      if (selected) this.checked = new Set(csv(selected));
      if (this.page === 1) this.page = this.effectiveDefaultPage;
      this.initialized = true;
    }
    // Fewer rows than before (a filter outside the table, say) can leave the current page
    // empty. No rows at all keeps the page, so `default-page` survives until data arrives.
    if (this.paginated && this.page > 1) {
      const pages = Math.ceil(this.processed.length / this.effectivePageSize);
      if (pages > 0 && this.page > pages) this.page = pages;
    }
  }

  /** Currently selected row ids. */
  get selectedIds(): string[] {
    return [...this.checked];
  }

  /** Currently selected row objects. */
  get selectedRows(): Row[] {
    return this.sourceRows.filter((row, i) => this.checked.has(this.rowId(row, i)));
  }

  private get effectiveColumns(): string[] {
    let cols = this.columns.length
      ? this.columns
          .filter((c) => typeof c === "string" || !c.hidden)
          .map((c) => (typeof c === "string" ? c : c.key))
      : this.data.length
        ? Object.keys(this.data[0])
        : Object.keys(this.effectiveColumnAliases);
    const include = this.includeColumns;
    const exclude = this.excludeColumns;
    if (include) {
      const inc = csv(include);
      cols = inc.filter((c) => cols.includes(c) || this.effectiveColumnAliases[c]);
    } else if (exclude) {
      const exc = csv(exclude);
      cols = cols.filter((c) => !exc.includes(c));
    }
    return cols;
  }

  private get effectiveColumnAliases(): Record<string, string> {
    return this.columnAliases ?? {};
  }

  private get effectiveActions(): LoomiActionIcon[] {
    return this.actionIcons ?? [];
  }

  private get effectivePageSize(): number {
    return Math.max(1, Number(this.pageSize) || 25);
  }

  /** The picker's choices, smallest first; empty when `page-size-options` isn't set. */
  private get pageSizes(): number[] {
    const options = (this.pageSizeOptions ?? []).filter((n) => Number.isInteger(n) && n > 0);
    if (!options.length) return [];
    return [...new Set([...options, this.effectivePageSize])].sort((a, b) => a - b);
  }

  private emitPageChange(): void {
    this.dispatchEvent(
      new CustomEvent<LoomiTablePageChangeDetail>("loomi-page-change", {
        bubbles: true,
        composed: true,
        detail: { page: this.page, pageSize: this.effectivePageSize },
      }),
    );
  }

  private renderPageSizePicker(): TemplateResult | typeof nothing {
    const sizes = this.pageSizes;
    if (!sizes.length) return nothing;
    return html`<label class="loomi-page-size" part="page-size">
      ${loomiT("dataGrid.rowsPerPage", {}, this.locale)}
      <select
        @change=${(e: Event) => {
          this.pageSize = Number((e.target as HTMLSelectElement).value);
          this.page = 1;
          this.emitPageChange();
        }}
      >
        ${sizes.map(
          (size) =>
            html`<option value=${size} .selected=${size === this.effectivePageSize}>${size}</option>`,
        )}
      </select>
    </label>`;
  }

  private get effectiveDefaultPage(): number {
    return Math.max(1, Number(this.defaultPage) || 1);
  }

  private get effectiveIdKey(): string {
    return this.idKey;
  }

  private get sourceRows(): Row[] {
    const limit = Number(this.limit) || 0;
    return limit > 0 ? this.data.slice(0, limit) : this.data;
  }

  /** The definition object for a column key, when `columns` holds one. */
  private columnDef(key: string): LoomiTableColumn | undefined {
    return this.columns.find((c): c is LoomiTableColumn => typeof c !== "string" && c.key === key);
  }

  private headingText(col: string): string {
    const label = this.columnDef(col)?.label;
    if (label !== undefined) return label;
    return this.effectiveColumnAliases[col] ?? col.replace(/_/g, " ");
  }

  private columnStyle(col: string): string | typeof nothing {
    const def = this.columnDef(col);
    if (!def) return nothing;
    const style = [
      def.align && ["start", "center", "end"].includes(def.align) ? `text-align:${def.align}` : "",
      cssLength(def.width) && `width:${cssLength(def.width)}`,
      cssLength(def.minWidth) && `min-width:${cssLength(def.minWidth)}`,
      cssLength(def.maxWidth) && `max-width:${cssLength(def.maxWidth)}`,
    ].filter(Boolean);
    return style.length ? style.join(";") : nothing;
  }

  private renderCellValue(col: string, row: Row, rowIndex: number): unknown {
    const column = this.columnDef(col);
    const value = row[col];
    if (column?.cellRenderer) {
      const content = column.cellRenderer({ value, row, rowIndex, column });
      return column.html && typeof content === "string" ? unsafeHTML(content) : content;
    }
    return column?.formatter ? column.formatter(value, row) : value;
  }

  private isSortable(col: string): boolean {
    const own = this.columnDef(col)?.sortable;
    if (own !== undefined) return own;
    if (!this.sortable) return false;
    const sortableColumns = this.sortableColumns;
    if (!sortableColumns) return true;
    return csv(sortableColumns).includes(col);
  }

  private rowIndexFor?: Row[];
  private rowIndex = new WeakMap<Row, number>();

  /**
   * A row's id, or, when it has none, its position in `data` — never its position after
   * sorting or filtering, which would make a checked row's id point at another row.
   */
  private rowId(row: Row, i: number): string {
    const own = row[this.effectiveIdKey];
    if (own != null) return String(own);
    if (this.rowIndexFor !== this.data) {
      this.rowIndex = new WeakMap();
      this.data.forEach((r, j) => this.rowIndex.set(r, j));
      this.rowIndexFor = this.data;
    }
    return String(this.rowIndex.get(row) ?? i);
  }

  private get processed(): Row[] {
    let rows = [...this.sourceRows];
    if (this.query) {
      const q = this.query.toLowerCase();
      rows = rows.filter((r) =>
        this.effectiveColumns.some((c) =>
          String(r[c] ?? "")
            .toLowerCase()
            .includes(q),
        ),
      );
    }
    if (this.sortKey) {
      const k = this.sortKey;
      rows.sort((a, b) => {
        const av = a[k],
          bv = b[k];
        const an = Number(av),
          bn = Number(bv);
        let cmp: number;
        if (!Number.isNaN(an) && !Number.isNaN(bn)) cmp = an - bn;
        else cmp = String(av ?? "").localeCompare(String(bv ?? ""));
        return this.sortDir === "asc" ? cmp : -cmp;
      });
    }
    return rows;
  }

  private get pageRows(): Row[] {
    const rows = this.processed;
    if (!this.paginated) return rows;
    const start = (this.page - 1) * this.effectivePageSize;
    return rows.slice(start, start + this.effectivePageSize);
  }

  private get rowTemplateHtml(): string {
    // A <template slot="row"> lives in the light DOM, which is unreadable while server
    // rendering; fall back to the attribute forms, which are.
    if (isServer) return this.rowTemplate;
    const template = this.querySelector<HTMLTemplateElement>('template[slot="row"]');
    return template?.innerHTML || this.rowTemplate;
  }

  private get headerTemplateHtml(): string {
    if (isServer) return "";
    const template = this.querySelector<HTMLTemplateElement>('template[slot="header"]');
    return template?.innerHTML || "";
  }

  /**
   * Static rows from a `<template slot="body">`. A template is the only way to author rows
   * in plain HTML: the parser drops a bare `<tr>` that isn't inside a `<table>`, so it
   * never reaches the default slot.
   */
  private get bodyTemplateHtml(): string {
    if (isServer) return "";
    const template = this.querySelector<HTMLTemplateElement>('template[slot="body"]');
    return template?.innerHTML || "";
  }

  /** `<template slot="styles">` content: page-authored `<style>` for the stamped rows. */
  private get stylesTemplateHtml(): string {
    if (isServer) return "";
    const template = this.querySelector<HTMLTemplateElement>('template[slot="styles"]');
    return template?.innerHTML || "";
  }

  private get footerTemplateHtml(): string {
    if (isServer) return "";
    const template = this.querySelector<HTMLTemplateElement>('template[slot="footer"]');
    return template?.innerHTML || "";
  }

  /**
   * Per-column options read from a `<template slot="header">`'s cells: `align`
   * (`start` | `center` | `end`), `nowrap` and `width`. They apply to the whole column —
   * header, body and footer — as a generated stylesheet, since page CSS can't reach cells
   * stamped in this shadow root.
   */
  private columnOptionCss(): string {
    const header = this.headerTemplateHtml;
    if (!header || typeof document === "undefined") return "";
    const tpl = document.createElement("template");
    tpl.innerHTML = `<table><thead><tr>${header}</tr></thead></table>`;
    const cells = Array.from(tpl.content.querySelectorAll("th, td"));
    const hasData = this.data.length > 0;
    const offset = (this.checkable && hasData ? 1 : 0) + (this.showRowNumbers && hasData ? 1 : 0);
    const rules: string[] = [];
    let column = offset;
    for (const cell of cells) {
      const n = column + 1;
      column += Math.max(1, Number(cell.getAttribute("colspan")) || 1);
      const decl: string[] = [];
      const align = cell.getAttribute("align");
      if (align === "end" || align === "right") decl.push("text-align: end");
      else if (align === "center" || align === "middle") decl.push("text-align: center");
      else if (align === "start" || align === "left") decl.push("text-align: start");
      if (cell.hasAttribute("nowrap")) decl.push("white-space: nowrap");
      const width = cell.getAttribute("width");
      if (width && /^[\d.]+(px|rem|em|%|ch)?$/.test(width))
        decl.push(`width: ${/\d$/.test(width) ? `${width}px` : width}`);
      if (decl.length) rules.push(`table > * > tr > :nth-child(${n}) { ${decl.join("; ")}; }`);
    }
    return rules.join("\n");
  }

  /** Tag stamped rows and cells with parts, so `loomi-table::part(cell)` can style them. */
  private applyCellParts(): void {
    const table = this.renderRoot.querySelector("table");
    if (!table) return;
    for (const tr of table.querySelectorAll("tr")) tr.part.add("row");
    for (const cell of table.querySelectorAll(":scope > thead > tr > *"))
      cell.part.add("header-cell");
    for (const cell of table.querySelectorAll(":scope > tbody > tr > *")) cell.part.add("cell");
    for (const cell of table.querySelectorAll(":scope > tfoot > tr > *"))
      cell.part.add("footer-cell");
  }

  private get hasManualRows(): boolean {
    // Light DOM is not readable during server rendering; hydration fills this in on the client.
    if (isServer) return false;
    return [...this.children].some((child) => {
      if (child instanceof HTMLTemplateElement) return false;
      const slot = child.getAttribute("slot") || "";
      return slot !== "header" && slot !== "row" && slot !== "body";
    });
  }

  private onSortKey(e: KeyboardEvent, col: string): void {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    this.toggleSort(col);
  }

  private toggleSort(col: string): void {
    if (this.sortKey === col) this.sortDir = this.sortDir === "asc" ? "desc" : "asc";
    else {
      this.sortKey = col;
      this.sortDir = "asc";
    }
  }

  private emitSelection(): void {
    this.selectedValue = [...this.checked].join(",");
    this.dispatchEvent(
      new CustomEvent("loomi-selection-change", {
        bubbles: true,
        composed: true,
        detail: {
          ids: this.selectedIds,
          rows: this.selectedRows,
          selectedValue: this.selectedValue,
        },
      }),
    );
  }

  private toggleRow(id: string, on: boolean): void {
    const next = new Set(this.checked);
    if (on) next.add(id);
    else next.delete(id);
    this.checked = next;
    this.emitSelection();
  }

  private toggleAll(on: boolean): void {
    const next = new Set(this.checked);
    this.processed.forEach((r, i) => {
      const id = this.rowId(r, i);
      if (on) next.add(id);
      else next.delete(id);
    });
    this.checked = next;
    this.emitSelection();
  }

  private get allChecked(): boolean {
    const rows = this.processed;
    return rows.length > 0 && rows.every((r, i) => this.checked.has(this.rowId(r, i)));
  }

  private resolveClick(click: string, row: Row): string {
    return click.replace(/\{([\w.-]+)\}/g, (_, key: string) => String(row[key] ?? ""));
  }

  private callNamedAction(action: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent("loomi-action-call", { bubbles: true, composed: true, detail }),
    );
    const match = action.match(/^([A-Za-z_$][\w$]*)\(\)$/);
    if (!match) return;
    const fn = (globalThis as unknown as Record<string, unknown>)[match[1]];
    if (typeof fn === "function") (fn as () => void)();
  }

  private renderActionIcon(item: LoomiActionIcon, row: Row): TemplateResult {
    const variant = item.iconType ?? item.icon_type ?? "outline";
    const hasIcon = hasLoomiIcon(item.icon, variant);
    const filled = (item.buttonOutline ?? item.button_outline) === false;
    const style = `${accentVars(item.color || "secondary")}--_loomi-accent-bg:${cssColor(item.color || "secondary", 600)}`;
    return html`<button
      class="loomi-action ${filled ? "filled" : ""}"
      title=${item.tip ?? nothing}
      aria-label=${item.tip ?? item.icon}
      style=${style}
      @click=${(e: Event) => {
        e.stopPropagation();
        const name = item.name ?? item.icon;
        const resolvedClick = item.click ? this.resolveClick(item.click, row) : "";
        this.dispatchEvent(
          new CustomEvent("loomi-action", {
            bubbles: true,
            composed: true,
            detail: { name, row, action: item, click: item.click, resolvedClick },
          }),
        );
        if (resolvedClick)
          this.callNamedAction(resolvedClick, {
            name,
            row,
            action: item,
            click: item.click,
            resolvedClick,
          });
      }}
    >
      ${
        hasIcon
          ? html`<svg viewBox="0 0 24 24" fill=${variant === "solid" ? "currentColor" : "none"} stroke=${variant === "solid" ? "none" : "currentColor"} stroke-width="1.6" aria-hidden="true">${loomiIcon(item.icon, variant)}</svg>`
          : item.icon
      }
    </button>`;
  }

  private onRowClick(row: Row, id: string, e?: MouseEvent | KeyboardEvent): void {
    if (this.selectable) this.toggleRow(id, !this.checked.has(id));
    const href = this.rowHref?.(row) || undefined;
    if (href && e) e.preventDefault();
    const event = new CustomEvent("loomi-row-click", {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { row, id, ...(href ? { href } : {}) },
    });
    if (!this.dispatchEvent(event) || !href) return;
    if (e && (e.ctrlKey || e.metaKey)) window.open(href, "_blank", "noopener");
    else window.location.assign(href);
  }

  private onRowKey(e: KeyboardEvent, row: Row, id: string): void {
    if (e.target !== e.currentTarget) return;
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    this.onRowClick(row, id, e);
  }

  private get rowsActivate(): boolean {
    return this.clickable || !!this.rowHref;
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("searchContainer")) this.removeExternalSearch();
    this.renderExternalSearch();
    this.observeScrollRegion();
    this.applyCellParts();
  }

  override disconnectedCallback(): void {
    this.removeExternalSearch();
    this.scrollObserver?.disconnect();
    this.scrollObserver = undefined;
    super.disconnectedCallback();
  }

  private get scrollEl(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(".loomi-scroll");
  }

  /**
   * Watch the scroll box and the table inside it: the box resizes with the viewport,
   * the table with its content, and either can flip whether the table overflows.
   */
  private observeScrollRegion(): void {
    if (this.scrollObserver || typeof ResizeObserver === "undefined") return;
    const scroll = this.scrollEl;
    const table = scroll?.querySelector("table");
    if (!scroll || !table) return;
    this.scrollObserver = new ResizeObserver(() => this.syncOverflow());
    this.scrollObserver.observe(scroll);
    this.scrollObserver.observe(table);
  }

  /**
   * A horizontally scrolling table has to be reachable from the keyboard (WCAG 2.1.1),
   * so while it overflows the scroll box becomes a named, focusable region that arrow
   * keys scroll natively. It goes back to a plain box once everything fits, so a table
   * that doesn't scroll adds no extra tab stop. Runs from the ResizeObserver, whose
   * initial callback covers the first render.
   */
  private syncOverflow(): void {
    const scroll = this.scrollEl;
    if (!scroll) return;
    const overflowing = scroll.scrollWidth > scroll.clientWidth;
    if (overflowing !== this.overflowing) this.overflowing = overflowing;
  }

  /** Name for the scroll region: host `aria-label`, then host `title`, then localized. */
  private get scrollRegionLabel(): string {
    return this.accessibilityLabel || this.title || loomiT("table.scrollRegion", {}, this.locale);
  }

  private get searchField(): TemplateResult {
    const searchPlaceholder = loomiDefaultText(
      this.searchPlaceholder,
      DEFAULT_SEARCH_PLACEHOLDER,
      "table.searchPlaceholder",
      this.locale,
    );
    return html`<loomi-input
      class="loomi-search-input"
      type="search"
      size="small"
      no-clearing
      clearable
      prefix-icon="magnifying-glass"
      .placeholder=${searchPlaceholder}
      .value=${this.query}
      .locale=${this.locale}
      @input=${(e: Event) => {
        this.query = (e.target as HTMLElement & { value: string }).value;
        this.page = 1;
      }}
    ></loomi-input>`;
  }

  private removeExternalSearch(): void {
    if (!this.externalSearchMount) return;
    litRender(nothing, this.externalSearchMount);
    this.externalSearchMount.remove();
    this.externalSearchMount = undefined;
  }

  private renderExternalSearch(): void {
    if (!this.searchable || !this.searchContainer) {
      this.removeExternalSearch();
      return;
    }

    const container = document.querySelector<HTMLElement>(this.searchContainer);
    if (!container) {
      this.removeExternalSearch();
      return;
    }

    if (!this.externalSearchMount || this.externalSearchMount.parentElement !== container) {
      this.removeExternalSearch();
      this.externalSearchMount = document.createElement("div");
      this.externalSearchMount.className = "loomi-table-search-container";
      container.append(this.externalSearchMount);
    }
    litRender(this.searchField, this.externalSearchMount);
  }

  private renderEmpty(colSpan: number, noDataMessage: string): TemplateResult {
    const messageAsEmptyState = this.messageAsEmptyState;
    if (!messageAsEmptyState)
      return html`<tr><td class="loomi-empty" colspan=${colSpan}>${noDataMessage}</td></tr>`;
    const showImage = this.showImage;
    const buttonLabel = this.buttonLabel;
    return html`<tr><td class="loomi-empty" colspan=${colSpan}>
      <div class="loomi-empty-state">
        ${showImage ? html`<img src=${this.image} alt="" />` : nothing}
        ${this.heading ? html`<div class="loomi-empty-heading">${this.heading}</div>` : nothing}
        <div>${noDataMessage}</div>
        ${
          buttonLabel
            ? html`<button class="loomi-empty-button" type="button" @click=${() => {
                const action = this.emptyAction;
                this.dispatchEvent(
                  new CustomEvent("loomi-empty-action", {
                    bubbles: true,
                    composed: true,
                    detail: { action },
                  }),
                );
                if (action) this.callNamedAction(action, { action });
              }}>${buttonLabel}</button>`
            : nothing
        }
      </div>
    </td></tr>`;
  }

  private renderHeadingCell(col: string): TemplateResult {
    const sortable = this.isSortable(col);
    const active = this.sortKey === col;
    return html`<th
      class="${this.uppercasing ? "uppercasing" : ""} ${sortable ? "sortable" : ""}"
      style=${this.columnStyle(col)}
      tabindex=${sortable ? 0 : nothing}
      aria-sort=${active ? (this.sortDir === "asc" ? "ascending" : "descending") : sortable ? "none" : nothing}
      @click=${sortable ? () => this.toggleSort(col) : nothing}
      @keydown=${sortable ? (e: KeyboardEvent) => this.onSortKey(e, col) : nothing}
    >
      <span class="loomi-th-inner">
        ${this.headingText(col)}
        ${sortable ? html`<svg class="loomi-sort-ico ${active ? "active" : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${SORT}</svg>` : nothing}
      </span>
    </th>`;
  }

  private renderAutoRow(row: Row, id: string, index: number, selected: boolean): TemplateResult {
    const cols = this.effectiveColumns;
    const offset = this.paginated ? (this.page - 1) * this.effectivePageSize : 0;
    const href = this.rowHref?.(row) || undefined;
    const active = this.rowsActivate;
    return html`<tr
      class=${selected ? "selected" : ""}
      data-id=${id}
      tabindex=${active ? "0" : nothing}
      @click=${(e: MouseEvent) => this.onRowClick(row, id, e)}
      @keydown=${active ? (e: KeyboardEvent) => this.onRowKey(e, row, id) : nothing}
    >
      ${
        this.checkable
          ? html`<td class="loomi-check-col"><loomi-checkbox no-clearing .checked=${selected} @click=${(e: Event) => e.stopPropagation()} @change=${(e: Event) => this.toggleRow(id, (e.target as HTMLInputElement & { checked: boolean }).checked)}></loomi-checkbox></td>`
          : nothing
      }
      ${this.showRowNumbers ? html`<td class="loomi-num-col">${offset + index + 1}</td>` : nothing}
      ${cols.map((c, ci) => {
        const value = this.renderCellValue(c, row, offset + index);
        return html`<td data-row-id=${id} data-column=${c} style=${this.columnStyle(c)}>${
          href && ci === 0
            ? html`<a class="loomi-row-link" part="row-link" href=${href} tabindex="-1">${value}</a>`
            : value
        }</td>`;
      })}
      ${
        this.effectiveActions.length
          ? html`<td class="loomi-actions-col"><span class="loomi-actions" @click=${(e: Event) => e.stopPropagation()}>${this.effectiveActions.map((a) => this.renderActionIcon(a, row))}</span></td>`
          : nothing
      }
    </tr>`;
  }

  private renderCustomRows(): TemplateResult {
    const template = this.rowTemplateHtml;
    if (!template) return html`<slot></slot>`;
    return html`${this.pageRows.map((row) => unsafeHTML(fillTemplate(template, row)))}`;
  }

  private renderBody(colSpan: number, noDataMessage: string): TemplateResult[] | TemplateResult {
    if (this.data.length === 0 && this.hasManualRows) return html`<slot></slot>`;
    if (this.data.length === 0 && this.bodyTemplateHtml)
      return html`${unsafeHTML(this.bodyTemplateHtml)}`;

    if (this.layout === "custom") {
      if (this.pageRows.length === 0 && this.data.length > 0)
        return this.renderEmpty(colSpan, noDataMessage);
      if (this.data.length === 0 && this.rowTemplateHtml)
        return this.renderEmpty(colSpan, noDataMessage);
      return this.renderCustomRows();
    }

    const rows = this.pageRows;
    if (rows.length === 0) return this.renderEmpty(colSpan, noDataMessage);

    const groupBy = this.groupBy;
    const out: TemplateResult[] = [];
    const offset = this.paginated ? (this.page - 1) * this.effectivePageSize : 0;
    const indexedRows = rows.map((row, i) => ({ row, pageIndex: i, absoluteIndex: offset + i }));
    if (groupBy) {
      const groups = new Map<unknown, typeof indexedRows>();
      indexedRows.forEach((entry) => {
        const key = entry.row[groupBy] ?? "";
        groups.set(key, [...(groups.get(key) ?? []), entry]);
      });
      groups.forEach((entries, groupValue) => {
        out.push(
          html`<tr class="loomi-group-row"><td colspan=${colSpan}>${groupValue as string}</td></tr>`,
        );
        entries.forEach(({ row, pageIndex, absoluteIndex }) => {
          const id = this.rowId(row, absoluteIndex);
          out.push(this.renderAutoRow(row, id, pageIndex, this.checked.has(id)));
        });
      });
      return out;
    }
    indexedRows.forEach(({ row, pageIndex, absoluteIndex }) => {
      const id = this.rowId(row, absoluteIndex);
      out.push(this.renderAutoRow(row, id, pageIndex, this.checked.has(id)));
    });
    return out;
  }

  override render(): TemplateResult {
    const cols = this.effectiveColumns;
    const actionsTitle = loomiDefaultText(
      this.actionsTitle,
      DEFAULT_ACTIONS_TITLE,
      "table.actionsTitle",
      this.locale,
    );
    const noDataMessage = loomiDefaultText(
      this.noDataMessage,
      DEFAULT_NO_DATA_MESSAGE,
      "table.noDataMessage",
      this.locale,
    );
    const colSpan = Math.max(
      1,
      cols.length +
        (this.checkable ? 1 : 0) +
        (this.showRowNumbers ? 1 : 0) +
        (this.effectiveActions.length ? 1 : 0),
    );
    const tableCls = [
      this.striped ? "striped" : "",
      this.divided ? "divided" : "",
      this.dividerStyle === "thin" ? "thin" : "",
      this.hasHover ? "hoverable" : "",
      this.compact ? "compact" : "",
      this.celled ? "celled" : "",
      this.selectable || this.rowsActivate ? "clickable" : "",
      this.transparent ? "transparent" : "",
    ].join(" ");
    const hasData = this.data.length > 0;
    const hasTemplateHeader = !!this.headerTemplateHtml;

    const shellCls = [this.hasBorder ? "bordered" : "", this.hasShadow ? "shadow" : ""].join(" ");

    const footerHtml = this.footerTemplateHtml;
    const columnCss = this.columnOptionCss();

    return html`<div class="loomi-wrap">
      ${columnCss ? unsafeHTML(`<style>${columnCss}</style>`) : nothing}
      ${this.stylesTemplateHtml ? unsafeHTML(this.stylesTemplateHtml) : nothing}
      <div class="loomi-shell ${shellCls}">
        ${
          this.searchable
            ? this.searchContainer
              ? nothing
              : html`<div class="loomi-toolbar">${this.searchField}</div>`
            : nothing
        }

        <div
          class="loomi-scroll"
          part="scroll"
          tabindex=${this.overflowing ? "0" : nothing}
          role=${this.overflowing ? "region" : nothing}
          aria-label=${this.overflowing ? this.scrollRegionLabel : nothing}
        >
          <table class=${tableCls} data-current-page=${this.page}>
            <thead>
              <tr>
                ${
                  this.checkable && hasData
                    ? html`<th class="loomi-check-col"><loomi-checkbox no-clearing .checked=${this.allChecked} @change=${(e: Event) => this.toggleAll((e.target as HTMLInputElement & { checked: boolean }).checked)}></loomi-checkbox></th>`
                    : nothing
                }
                ${this.showRowNumbers && hasData ? html`<th class="loomi-num-col ${this.uppercasing ? "uppercasing" : ""}">#</th>` : nothing}
                ${
                  hasTemplateHeader
                    ? unsafeHTML(this.headerTemplateHtml)
                    : cols.length
                      ? cols.map((c) => this.renderHeadingCell(c))
                      : html`<slot name="header"></slot>`
                }
                ${this.effectiveActions.length && hasData ? html`<th class="loomi-actions-col ${this.uppercasing ? "uppercasing" : ""}">${actionsTitle}</th>` : nothing}
              </tr>
            </thead>
            <tbody>
              ${this.renderBody(colSpan, noDataMessage)}
            </tbody>
            ${footerHtml ? html`<tfoot>${unsafeHTML(footerHtml)}</tfoot>` : nothing}
          </table>
        </div>

        ${
          this.paginated && this.processed.length > (this.pageSizes[0] ?? this.effectivePageSize)
            ? html`<div class="loomi-footer">
              <loomi-pagination
                .total=${this.processed.length}
                .pageSize=${this.effectivePageSize}
                .page=${this.page}
                .locale=${this.locale}
                .paginationStyle=${this.paginationStyle}
                .showTotal=${this.showTotal}
                .showPageNumber=${this.showPageNumber}
                .showTotalPages=${this.showTotalPages}
                .totalLabel=${this.totalLabel}
                @loomi-page-change=${(e: CustomEvent) => {
                  // It crosses the shadow boundary by itself; the table sends its own.
                  e.stopPropagation();
                  this.page = e.detail.page;
                  this.emitPageChange();
                }}
              ></loomi-pagination>
              ${this.renderPageSizePicker()}
            </div>`
            : nothing
        }
      </div>
    </div>`;
  }
}

export interface LoomiTableActionDetail {
  name: string;
  row: Record<string, unknown>;
  action: LoomiActionIcon;
  click: string | undefined;
  resolvedClick: string;
}

export interface LoomiTableRowClickDetail {
  row: Record<string, unknown>;
  id: string;
  /** The row's link when `rowHref` is set. */
  href?: string;
}

export interface LoomiTableSelectionChangeDetail {
  ids: string[];
  rows: Record<string, unknown>[];
  selectedValue: string;
}

export interface LoomiTableEmptyActionDetail {
  action: string;
}

export interface LoomiTablePageChangeDetail {
  page: number;
  pageSize: number;
}

/** Event map for `<loomi-table>`. `loomi-selection-change`, `loomi-empty-action`
 * and `loomi-page-change` are dispatched by several loomi components with
 * different detail shapes, so they are typed per package instead of globally
 * on `HTMLElementEventMap`. */
export interface LoomiTableEventMap {
  "loomi-action": CustomEvent<LoomiTableActionDetail>;
  "loomi-action-call": CustomEvent<Record<string, unknown>>;
  "loomi-row-click": CustomEvent<LoomiTableRowClickDetail>;
  "loomi-selection-change": CustomEvent<LoomiTableSelectionChangeDetail>;
  "loomi-empty-action": CustomEvent<LoomiTableEmptyActionDetail>;
  "loomi-page-change": CustomEvent<LoomiTablePageChangeDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-table": LoomiTable;
  }

  interface HTMLElementEventMap {
    "loomi-action": CustomEvent<LoomiTableActionDetail>;
    "loomi-action-call": CustomEvent<Record<string, unknown>>;
    "loomi-row-click": CustomEvent<LoomiTableRowClickDetail>;
  }
}
