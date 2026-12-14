import { html, nothing, type PropertyValues } from "lit";
import { customElement } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import {
  LoomiElement,
  loomiStyles,
  watchDarkMode,
  loomiT,
  loomiDefaultText,
  booleanAttribute,
} from "@loomidev/core";
import { CellTemplateCache } from "./cell-template.js";
import { dataGridStyles } from "./data-grid-styles.js";
import type {
  DataGridHost,
  GridCellCoordinates,
  GridModule,
  GridModuleContext,
} from "./grid-module.js";
import {
  formatCellValue,
  getRowMeta,
  resolveRowKey,
  orderPinnedColumns,
  computeColumnPinLayout,
  SELECTION_COLUMN_WIDTH_PX,
  type ColumnPinLayout,
} from "./grid-utils.js";
import type {
  DataGridActiveCell,
  DataGridCellEditDetail,
  DataGridColumn,
  DataGridColumnResizeDetail,
  DataGridDensity,
  DataGridPageChangeDetail,
  DataGridRecord,
  DataGridRowActionDetail,
  DataGridSavedViewChangeDetail,
  DataGridSelectionChangeDetail,
  DataGridSort,
  DataGridSortChangeDetail,
  DataGridToggleRowDetail,
} from "./types.js";
import type { DataGridExportRequestDetail } from "./modules/export.js";

const DEFAULT_PAGE_SIZE = 10;
const DEFAULT_MIN_COLUMN_WIDTH = 60;

const pageSizeOptionsConverter = {
  fromAttribute: (value: string | null): number[] =>
    (value ?? "")
      .split(",")
      .map((part) => Number(part.trim()))
      .filter((size) => Number.isInteger(size) && size > 0),
  toAttribute: (value: number[]) => value.join(","),
};

// Defaults are translated when left untouched, and used verbatim once a consumer sets
// their own — see loomiDefaultText.
const DEFAULT_EMPTY_TITLE = "No rows found";
const DEFAULT_EMPTY_DESCRIPTION = "Try changing the filters or search term.";

/**
 * `<loomi-data-grid>` — a data grid with sorting, pagination, selection, column resizing
 * and pluggable modules (filtering, grouping, inline editing, export, …).
 *
 * Every event bubbles and is composed. `DataGridEventMap` in `./types.js` carries the
 * typed detail for each one.
 *
 * @fires loomi-page-change - `detail: { page, pageSize }` when the page or page size changes.
 * @fires loomi-sort-change - `detail: { sort }` when the sort column or direction changes.
 * @fires loomi-selection-change - `detail: { selectedKeys, selectedRows }` when the selection changes.
 * @fires loomi-row-action - `detail: { row, rowKey, source, href? }` when a row is clicked or Enter is pressed on a cell. Cancelable: `preventDefault()` stops the grid following `href`.
 * @csspart row - Each body row (`<tr>`).
 * @csspart cell - Each body cell (`<td>`).
 * @csspart row-link - The link `rowHref` puts in each row's first cell.
 * @cssprop --loomi-data-grid-link-color - Colour of links inside cells (defaults to primary-600).
 * @fires loomi-cell-edit - `detail: { row, rowKey, columnKey, previousValue, value }` after an inline edit commits.
 * @fires loomi-column-resize - `detail: { key, width }` when a column is resized.
 * @fires loomi-saved-view-change - `detail: { viewId, view }` when the active saved view changes.
 * @fires loomi-grid-toggle-row - `detail: { rowKey, row, expanded }` when a group or tree row is expanded or collapsed.
 * @fires loomi-export-request - `detail: { format, rows, columns, selectedOnly }` when an export is requested.
 *
 * @csspart cell-input - The always-open input of an editable cell (`inlineEditingModule({ mode: "always" })`).
 * @csspart cell-input-invalid - Also set on that input when its column's `invalid(row)` returns `true`.
 *
 * @cssprop [--loomi-data-grid-invalid-color=#dc2626] - Underline colour of an invalid always-open input.
 * @cssprop [--loomi-data-grid-invalid-bg=rgba(220, 38, 38, 0.08)] - Background of an invalid always-open input.
 * @cssprop --loomi-data-grid-accent - Accent colour for selected rows, the active cell and checkboxes.
 * @cssprop --loomi-data-grid-accent-soft - Light accent tint for the selection count badge.
 * @cssprop --loomi-data-grid-accent-softer - Lightest accent tint, used as the background of selected rows.
 * @cssprop --loomi-data-grid-accent-strong - Dark accent shade for text on accent tints.
 * @cssprop --loomi-data-grid-border - Colour of the grid's outer border.
 * @cssprop --loomi-data-grid-border-subtle - Colour of the lighter inner borders.
 * @cssprop --loomi-data-grid-divider - Colour of the line between rows.
 * @cssprop --loomi-data-grid-faint - Placeholder colour in always-editable cells.
 * @cssprop --loomi-data-grid-heading-bg - Background of the header row.
 * @cssprop --loomi-data-grid-muted - Text colour for secondary labels such as saved-view names and the loading message.
 * @cssprop --loomi-data-grid-surface - Main background colour.
 * @cssprop --loomi-data-grid-surface-hover - Background of a hovered row.
 * @cssprop --loomi-data-grid-surface-muted - Muted background for group rows; also the header background in dark mode.
 * @cssprop --loomi-data-grid-text - Primary text colour.
 * @cssprop --loomi-data-grid-text-secondary - Text colour of the header labels.
 */
@customElement("loomi-data-grid")
export class LoomiDataGrid<TRecord extends DataGridRecord = DataGridRecord>
  extends LoomiElement
  implements DataGridHost<TRecord>
{
  static properties = {
    ...LoomiElement.properties,
    columns: { attribute: false },
    data: { attribute: false },
    modules: { attribute: false },
    selectedKeys: { attribute: false },
    rowKey: { attribute: "row-key" },
    rowHref: { attribute: false },
    density: { reflect: true },
    emptyTitle: { attribute: "empty-title" },
    emptyDescription: { attribute: "empty-description" },
    locale: {},
    maxHeight: { attribute: "max-height" },
    page: { type: Number },
    pageSize: { attribute: "page-size", type: Number },
    pageSizeOptions: { attribute: "page-size-options", converter: pageSizeOptionsConverter },
    totalRows: { attribute: "total-rows", type: Number },
    selectable: { converter: booleanAttribute, reflect: true },
    loading: { converter: booleanAttribute, reflect: true },
    pagination: { converter: booleanAttribute, reflect: true },
    serverSide: { attribute: "server-side", converter: booleanAttribute, reflect: true },
    stickyHeader: { attribute: "sticky-header", converter: booleanAttribute, reflect: true },
    sort: { attribute: false },
    columnWidths: { attribute: false },
    _activeCell: { state: true },
    _resizingKey: { state: true },
  };

  static override styles = loomiStyles(dataGridStyles);

  columns: DataGridColumn<TRecord>[] = [];
  data: TRecord[] = [];
  /** Opt-in feature modules — filtering, row grouping, tree data, export, and more. See `@loomidev/data-grid/modules/*`. */
  modules: GridModule<TRecord>[] = [];
  selectedKeys: string[] = [];
  rowKey = "id";
  /**
   * Make each row a link: return its URL (or nothing for a row that isn't one). The first
   * cell renders a real `<a href>`, so middle-click, Cmd/Ctrl-click and "open in new tab"
   * work; a click anywhere else on the row follows it too.
   */
  rowHref?: (row: TRecord) => string | undefined;
  /** Set while the grid clicks a row link itself, so that click isn't reported twice. */
  private followingRowLink = false;
  density: DataGridDensity = "comfortable";
  emptyTitle: string = DEFAULT_EMPTY_TITLE;
  emptyDescription: string = DEFAULT_EMPTY_DESCRIPTION;
  locale = "";
  /** CSS max-height for the scroll container, e.g. `"420px"`. Pairs with `sticky-header` and virtual scrolling. */
  maxHeight = "";
  page = 1;
  pageSize = DEFAULT_PAGE_SIZE;
  /** Choices in the rows-per-page select. Attribute form: comma-separated, e.g. `page-size-options="20,40,80"`. The current `page-size` is always included. */
  pageSizeOptions: number[] = [10, 25, 50, 100];
  totalRows = 0;
  selectable = false;
  loading = false;
  pagination = true;
  serverSide = false;
  stickyHeader = true;

  /** Current sort. Settable up front for an initial sort, or externally for a controlled grid. */
  sort: DataGridSort | null = null;
  /** Per-column widths (px strings), keyed by column key. Populated by drag-resize; settable to restore saved widths. */
  columnWidths: Record<string, string> = {};
  private _activeCell: DataGridActiveCell | null = null;
  private _resizingKey: string | null = null;

  /** Modules currently attached (`attach()` called); reconciled against `modules` on every update. */
  private attachedModules: GridModule<TRecord>[] = [];
  /** Snapshot of the rows/columns from the most recent render, for handlers outside the template. */
  private renderedRows: TRecord[] = [];
  private renderedColumns: DataGridColumn<TRecord>[] = [];
  /** Full processed row set (post filter + sort + shape), exposed to modules via `ctx.rows`. */
  private processedRowsSnapshot: TRecord[] = [];
  private focusPending = false;
  /** Stamped `<template slot="cell-KEY">` content, reused between renders. */
  private readonly cellTemplates = new CellTemplateCache(this);

  private cleanupDarkWatch?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    this.cleanupDarkWatch = watchDarkMode((isDark) => {
      this.classList.toggle("is-dark", isDark);
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cleanupDarkWatch?.();
    for (const module of this.attachedModules) {
      module.detach?.(this.moduleContext);
    }
    this.attachedModules = [];
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this.reconcileModules();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.focusPending) {
      this.focusPending = false;
      this.focusActiveCell();
    }
  }

  private reconcileModules(): void {
    if (this.modules === this.attachedModules) {
      return;
    }
    for (const module of this.attachedModules) {
      module.detach?.(this.moduleContext);
    }
    this.attachedModules = this.modules;
    for (const module of this.attachedModules) {
      module.attach?.(this.moduleContext);
    }
  }

  private get moduleContext(): GridModuleContext<TRecord> {
    return {
      grid: this,
      columns: this.renderedColumns.length > 0 ? this.renderedColumns : this.columns,
      rows: this.processedRowsSnapshot,
      requestUpdate: () => this.requestUpdate(),
      dispatch: (name, detail) => this.dispatchGridEvent(name, detail),
      getRowKey: (row) => this.getRowKey(row),
    };
  }

  render() {
    const processedRows = this.getProcessedRows(this.moduleContext);
    this.processedRowsSnapshot = processedRows;
    const columns = this.getVisibleColumns(this.moduleContext);
    this.renderedColumns = columns;
    // Rebuild after the snapshots above are current, so toolbar/cell/body hooks see final rows+columns.
    const ctx = this.moduleContext;

    const bodyModule = this.attachedModules.find((module) => module.renderBody);
    const rows = bodyModule ? processedRows : this.getPageRows(processedRows);
    this.renderedRows = rows;

    const totalRows = this.getTotalRows(processedRows);
    const totalPages = this.getTotalPages(totalRows);
    const selectedCount = this.selectedKeys.length;
    const showPagination = this.pagination && !bodyModule;
    const belowTable = this.attachedModules
      .map((module) => module.renderBelowTable?.(processedRows, ctx))
      .filter((content) => content !== undefined);
    const pinLayout = computeColumnPinLayout(
      columns,
      this.columnWidths,
      this.selectable ? SELECTION_COLUMN_WIDTH_PX : 0,
    );

    return html`
      <section class="shell" aria-busy=${this.loading ? "true" : "false"}>
        ${this.renderToolbar(selectedCount, ctx)}
        <div class="grid-wrap" style=${this.maxHeight ? `max-height:${this.maxHeight}` : ""}>
          ${
            this.loading
              ? this.renderLoading()
              : processedRows.length === 0
                ? this.renderEmpty()
                : this.renderTable(columns, rows, bodyModule, ctx, pinLayout)
          }
        </div>
        ${belowTable.length > 0 ? html`<div class="below-table">${belowTable}</div>` : nothing}
        ${showPagination ? this.renderFooter(totalRows, totalPages) : nothing}
      </section>
    `;
  }

  private renderToolbar(selectedCount: number, ctx: GridModuleContext<TRecord>) {
    const startExtras = this.attachedModules
      .map((module) => module.renderToolbarStart?.(ctx))
      .filter((content) => content !== undefined);
    const endExtras = this.attachedModules
      .map((module) => module.renderToolbarEnd?.(ctx))
      .filter((content) => content !== undefined);

    if (startExtras.length === 0 && endExtras.length === 0 && selectedCount === 0) {
      return nothing;
    }

    return html`
      <div class="toolbar">
        <div class="toolbar-group">${startExtras}</div>
        <div class="toolbar-group">
          ${selectedCount > 0 ? html`<span class="selection-count">${selectedCount} selected</span>` : nothing}
          ${endExtras}
        </div>
      </div>
    `;
  }

  private renderLoading() {
    return html`
      <div class="loading" role="status">
        <strong>${loomiT("dataGrid.loadingTitle", {}, this.locale)}</strong>
        <span>${loomiT("dataGrid.loadingDescription", {}, this.locale)}</span>
      </div>
    `;
  }

  private renderEmpty() {
    return html`
      <div class="empty">
        <strong>${loomiDefaultText(this.emptyTitle, DEFAULT_EMPTY_TITLE, "dataGrid.emptyTitle", this.locale)}</strong>
        <span>${loomiDefaultText(this.emptyDescription, DEFAULT_EMPTY_DESCRIPTION, "dataGrid.emptyDescription", this.locale)}</span>
      </div>
    `;
  }

  private renderTable(
    columns: DataGridColumn<TRecord>[],
    rows: TRecord[],
    bodyModule: GridModule<TRecord> | undefined,
    ctx: GridModuleContext<TRecord>,
    pinLayout: ColumnPinLayout,
  ) {
    const renderRow = (row: TRecord, rowIndex: number) =>
      this.renderRow(columns, row, rowIndex, pinLayout);

    return html`
      <table role="grid" @keydown=${this.handleGridKeydown}>
        <colgroup>
          ${this.selectable ? html`<col style="width: ${SELECTION_COLUMN_WIDTH_PX}px" />` : nothing}
          ${columns.map((column) => html`<col style=${this.getColumnWidthStyle(column)} />`)}
        </colgroup>
        <thead>
          <tr>
            ${
              this.selectable
                ? html`
                  <th class="pin-select-column">
                    <input
                      type="checkbox"
                      aria-label=${loomiT("dataGrid.selectAll", {}, this.locale)}
                      .checked=${this.areAllVisibleRowsSelected(rows)}
                      @change=${(event: Event) => this.handleSelectAll(event, rows)}
                    />
                  </th>
                `
                : nothing
            }
            ${columns.map((column) => this.renderHeaderCell(column, pinLayout))}
          </tr>
        </thead>
        <tbody>
          ${bodyModule ? bodyModule.renderBody!(rows, columns, renderRow, ctx) : rows.map(renderRow)}
        </tbody>
      </table>
    `;
  }

  private renderHeaderCell(column: DataGridColumn<TRecord>, pinLayout: ColumnPinLayout) {
    const sorted = this.sort?.key === column.key;
    const sortIndicator = sorted ? (this.sort!.direction === "asc" ? "▲" : "▼") : "";
    // The glyph above is decorative; aria-sort is what actually conveys sort state.
    const ariaSort = !column.sortable
      ? nothing
      : sorted
        ? this.sort!.direction === "asc"
          ? "ascending"
          : "descending"
        : "none";
    const className = [this.getAlignClass(column), this.getPinCellClass(column, pinLayout)]
      .filter(Boolean)
      .join(" ");
    const pinStyle = this.getPinCellStyle(column, pinLayout);
    const resizable = column.resizable !== false;
    const extra = this.attachedModules
      .map((module) => module.renderHeaderExtra?.(column, this.moduleContext))
      .filter((content) => content !== undefined);

    return html`
      <th
        class=${className || nothing}
        style=${[this.getColumnWidthStyle(column), pinStyle].filter(Boolean).join("; ")}
        title=${column.description ?? nothing}
        aria-sort=${ariaSort}
      >
        <div class="th-content">
          ${
            column.sortable
              ? html`
                <button type="button" class="sort-button" @click=${() => this.handleSort(column)}>
                  <span>${column.label}</span>
                  <span class="sort-indicator" aria-hidden="true">${sortIndicator}</span>
                </button>
              `
              : html`<span>${column.label}</span>`
          }
        </div>
        ${extra}
        ${
          resizable
            ? html`
              <div
                class=${`resize-handle${this._resizingKey === column.key ? " resizing" : ""}`}
                @pointerdown=${(event: PointerEvent) => this.startResize(event, column)}
              ></div>
            `
            : nothing
        }
      </th>
    `;
  }

  private renderRow(
    columns: DataGridColumn<TRecord>[],
    row: TRecord,
    rowIndex: number,
    pinLayout: ColumnPinLayout,
  ) {
    const meta = getRowMeta(row);

    if (meta?.type === "group" || meta?.type === "pivot-header") {
      return this.renderGroupRow(row, columns.length + (this.selectable ? 1 : 0));
    }

    const rowKeyValue = this.getRowKey(row);
    const selected = this.selectedKeys.includes(rowKeyValue);
    const extraRowClass = this.attachedModules
      .map((module) => module.getRowClass?.(row, rowIndex, this.moduleContext))
      .filter((value): value is string => Boolean(value))
      .join(" ");

    return html`
      <tr
        class=${extraRowClass || nothing}
        data-selected=${selected ? "true" : "false"}
        aria-selected=${this.selectable ? (selected ? "true" : "false") : nothing}
        part="row"
        @click=${(event: MouseEvent) => this.handleRowClick(event, row, rowKeyValue)}
        @auxclick=${(event: MouseEvent) => this.handleRowAuxClick(event, row)}
      >
        ${
          this.selectable
            ? html`
              <td class="pin-select-column">
                <input
                  type="checkbox"
                  aria-label=${loomiT("dataGrid.selectRow", { row: String(rowKeyValue) }, this.locale)}
                  .checked=${selected}
                  @click=${(event: Event) => event.stopPropagation()}
                  @change=${(event: Event) => this.handleRowSelect(event, row)}
                />
              </td>
            `
            : nothing
        }
        ${columns.map((column, columnIndex) => this.renderDataCell(column, row, rowIndex, columnIndex, pinLayout))}
      </tr>
    `;
  }

  private renderGroupRow(row: TRecord, columnCount: number) {
    const meta = getRowMeta(row)!;
    const aggregateEntries = meta.aggregates ? Object.entries(meta.aggregates) : [];

    return html`
      <tr class="loomi-grid-row-group">
        <td colspan=${columnCount} style=${`padding-left: ${12 + (meta.depth ?? 0) * 16}px`}>
          ${
            meta.hasChildren !== false
              ? html`
                <button
                  type="button"
                  class="group-toggle"
                  aria-expanded=${meta.expanded ? "true" : "false"}
                  @click=${() => this.toggleRow(row)}
                >
                  ${meta.expanded ? "▾" : "▸"}
                </button>
              `
              : nothing
          }
          <strong>${meta.groupLabel}</strong>
          ${meta.count != null ? html`<span class="row-count">(${meta.count})</span>` : nothing}
          ${aggregateEntries.map(
            ([key, value]) =>
              html`<span class="row-count">&nbsp;· ${key}: ${formatCellValue(value)}</span>`,
          )}
        </td>
      </tr>
    `;
  }

  private renderDataCell(
    column: DataGridColumn<TRecord>,
    row: TRecord,
    rowIndex: number,
    columnIndex: number,
    pinLayout: ColumnPinLayout,
  ) {
    const cell: GridCellCoordinates<TRecord> = { row, rowIndex, columnIndex, column };
    const activeCell = this._activeCell ?? { rowIndex: 0, columnIndex: 0 };
    const isActive = activeCell.rowIndex === rowIndex && activeCell.columnIndex === columnIndex;
    const extraCellClass = this.attachedModules
      .map((module) => module.getCellClass?.(cell, this.moduleContext))
      .filter((value): value is string => Boolean(value))
      .join(" ");
    const className = [
      this.getAlignClass(column),
      extraCellClass,
      this.getPinCellClass(column, pinLayout),
    ]
      .filter(Boolean)
      .join(" ");
    const pinStyle = this.getPinCellStyle(column, pinLayout);

    return html`
      <td
        part="cell"
        class=${className || nothing}
        style=${pinStyle || nothing}
        tabindex=${isActive ? 0 : -1}
        data-row-index=${rowIndex}
        data-col-index=${columnIndex}
        data-active-cell=${isActive ? "true" : "false"}
        @focus=${() => this.setActiveCell(rowIndex, columnIndex)}
        @pointerdown=${(event: PointerEvent) => this.handleCellPointerDown(cell, event)}
        @pointerenter=${(event: PointerEvent) => this.handleCellPointerEnter(cell, event)}
        @dblclick=${(event: MouseEvent) => {
          for (const module of this.attachedModules) {
            module.onCellDblClick?.(cell, event, this.moduleContext);
          }
        }}
      >
        ${columnIndex === 0 ? this.renderFirstCellContent(column, row, rowIndex) : this.renderCellContent(column, cell)}
      </td>
    `;
  }

  private renderFirstCellContent(column: DataGridColumn<TRecord>, row: TRecord, rowIndex: number) {
    const meta = getRowMeta(row);
    const cellContent = this.renderCellContent(column, { row, rowIndex, columnIndex: 0, column });
    const href = meta ? undefined : this.rowHref?.(row);
    const content = href
      ? html`<a class="row-link" part="row-link" href=${href} tabindex="-1" data-row-key=${this.getRowKey(row)}>${cellContent}</a>`
      : cellContent;

    if (!meta || meta.depth == null) {
      return content;
    }

    return html`
      <span class="tree-indent" style=${`width: ${meta.depth * 16}px`}></span>
      ${
        meta.hasChildren
          ? html`
            <button
              type="button"
              class="group-toggle"
              aria-expanded=${meta.expanded ? "true" : "false"}
              @click=${(event: Event) => {
                event.stopPropagation();
                this.toggleRow(row);
              }}
            >
              ${meta.expanded ? "▾" : "▸"}
            </button>
          `
          : nothing
      }
      ${content}
    `;
  }

  private renderCellContent(column: DataGridColumn<TRecord>, cell: GridCellCoordinates<TRecord>) {
    for (const module of this.attachedModules) {
      const rendered = module.renderCell?.(cell.row[column.key], cell, this.moduleContext);
      if (rendered !== undefined) {
        return rendered;
      }
    }

    if (column.cellRenderer) {
      const content = column.cellRenderer({
        value: cell.row[column.key],
        row: cell.row,
        rowIndex: cell.rowIndex,
        column,
      });
      return column.html && typeof content === "string" ? unsafeHTML(content) : content;
    }

    const text = column.formatter
      ? column.formatter(cell.row[column.key] as TRecord[keyof TRecord], cell.row)
      : formatCellValue(cell.row[column.key]);
    return this.cellTemplates.stamp(cell.row, column.key, text) ?? text;
  }

  private renderFooter(totalRows: number, totalPages: number) {
    const t = (key: string, params: Record<string, string> = {}) =>
      loomiT(`dataGrid.${key}`, params, this.locale);
    const sizes = [...new Set([...this.pageSizeOptions, this.pageSize])].sort((a, b) => a - b);
    return html`
      <div class="footer">
        <span class="row-count">${t("rowCount", { count: String(totalRows) })}</span>
        <div class="pagination">
          <button type="button" ?disabled=${this.page <= 1} @click=${() => this.setPage(this.page - 1)}>
            ${t("previous")}
          </button>
          <span>${t("pageOf", { page: String(this.page), total: String(totalPages) })}</span>
          <button type="button" ?disabled=${this.page >= totalPages} @click=${() => this.setPage(this.page + 1)}>
            ${t("next")}
          </button>
          <select aria-label=${t("rowsPerPage")} @change=${this.handlePageSizeChange}>
            ${sizes.map(
              (size) =>
                html`<option value=${size} ?selected=${size === this.pageSize}>${t("pageSizeOption", { size: String(size) })}</option>`,
            )}
          </select>
        </div>
      </div>
    `;
  }

  // ---- Column resizing ----------------------------------------------------

  private getColumnWidthStyle(column: DataGridColumn<TRecord>) {
    const width = this.columnWidths[column.key] ?? column.width;
    const styles: string[] = [];
    if (width) {
      styles.push(`width: ${width}`);
    }
    if (column.minWidth) {
      styles.push(`min-width: ${column.minWidth}`);
    }
    if (column.maxWidth) {
      styles.push(`max-width: ${column.maxWidth}`);
    }
    return styles.join("; ");
  }

  private startResize = (event: PointerEvent, column: DataGridColumn<TRecord>): void => {
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget as HTMLElement;
    const headerCell = handle.closest("th") as HTMLElement | null;
    const startX = event.clientX;
    const startWidth = headerCell?.getBoundingClientRect().width ?? DEFAULT_MIN_COLUMN_WIDTH;
    const minWidth = column.minWidth ? parseFloat(column.minWidth) : DEFAULT_MIN_COLUMN_WIDTH;

    this._resizingKey = column.key;
    handle.setPointerCapture(event.pointerId);

    const onMove = (moveEvent: PointerEvent) => {
      const nextWidth = Math.max(minWidth, startWidth + (moveEvent.clientX - startX));
      this.columnWidths = { ...this.columnWidths, [column.key]: `${nextWidth}px` };
    };

    const onUp = () => {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      this._resizingKey = null;
      const width = parseFloat(this.columnWidths[column.key] ?? String(startWidth));
      this.dispatchGridEvent<DataGridColumnResizeDetail>("loomi-column-resize", {
        key: column.key,
        width,
      });
    };

    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
  };

  // ---- Keyboard navigation -------------------------------------------------

  private handleGridKeydown = (event: KeyboardEvent): void => {
    if (!this._activeCell) {
      return;
    }

    const { rowIndex, columnIndex } = this._activeCell;
    const row = this.renderedRows[rowIndex];
    const column = this.renderedColumns[columnIndex];
    if (!row || !column) {
      return;
    }

    const cell: GridCellCoordinates<TRecord> = { row, rowIndex, columnIndex, column };
    for (const module of this.attachedModules) {
      if (module.onCellKeydown?.(event, cell, this.moduleContext)) {
        event.preventDefault();
        return;
      }
    }

    switch (event.key) {
      case "ArrowUp":
        event.preventDefault();
        this.moveActiveCell(-1, 0);
        break;
      case "ArrowDown":
        event.preventDefault();
        this.moveActiveCell(1, 0);
        break;
      case "ArrowLeft":
        event.preventDefault();
        this.moveActiveCell(0, -1);
        break;
      case "ArrowRight":
        event.preventDefault();
        this.moveActiveCell(0, 1);
        break;
      case "Home":
        event.preventDefault();
        this.setActiveCell(rowIndex, 0);
        break;
      case "End":
        event.preventDefault();
        this.setActiveCell(rowIndex, this.renderedColumns.length - 1);
        break;
      case "PageUp":
        event.preventDefault();
        this.setPage(this.page - 1);
        break;
      case "PageDown":
        event.preventDefault();
        this.setPage(this.page + 1);
        break;
      case " ":
        if (this.selectable) {
          event.preventDefault();
          this.toggleRowSelection(row);
        }
        break;
      case "Enter":
        event.preventDefault();
        this.emitRowAction(row, this.getRowKey(row), "keyboard");
        break;
      default:
        break;
    }
  };

  private moveActiveCell(rowDelta: number, columnDelta: number): void {
    const current = this._activeCell ?? { rowIndex: 0, columnIndex: 0 };
    const nextRow = Math.max(
      0,
      Math.min(this.renderedRows.length - 1, current.rowIndex + rowDelta),
    );
    const nextColumn = Math.max(
      0,
      Math.min(this.renderedColumns.length - 1, current.columnIndex + columnDelta),
    );
    this.setActiveCell(nextRow, nextColumn);
  }

  private setActiveCell(rowIndex: number, columnIndex: number): void {
    this._activeCell = { rowIndex, columnIndex };
    this.focusPending = true;
  }

  private focusActiveCell(): void {
    if (!this._activeCell) {
      return;
    }
    const selector = `td[data-row-index="${this._activeCell.rowIndex}"][data-col-index="${this._activeCell.columnIndex}"]`;
    const cell = this.shadowRoot?.querySelector<HTMLElement>(selector);
    cell?.focus();
  }

  // ---- Pointer hooks (spreadsheet range selection etc.) --------------------

  private handleCellPointerDown(cell: GridCellCoordinates<TRecord>, event: PointerEvent): void {
    this.setActiveCell(cell.rowIndex, cell.columnIndex);
    for (const module of this.attachedModules) {
      module.onCellPointerDown?.(cell, event, this.moduleContext);
    }
  }

  private handleCellPointerEnter(cell: GridCellCoordinates<TRecord>, event: PointerEvent): void {
    for (const module of this.attachedModules) {
      module.onCellPointerEnter?.(cell, event, this.moduleContext);
    }
  }

  // ---- Sorting --------------------------------------------------------------

  private handleSort(column: DataGridColumn<TRecord>): void {
    if (!column.sortable) {
      return;
    }

    if (this.sort?.key !== column.key) {
      this.sort = { key: column.key, direction: "asc" };
    } else if (this.sort.direction === "asc") {
      this.sort = { key: column.key, direction: "desc" };
    } else {
      this.sort = null;
    }

    this.page = 1;
    this.dispatchGridEvent<DataGridSortChangeDetail>("loomi-sort-change", { sort: this.sort });
  }

  // ---- Selection --------------------------------------------------------------

  private handleRowSelect(event: Event, row: TRecord): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.setRowSelected(row, checked);
  }

  private toggleRowSelection(row: TRecord): void {
    const rowKeyValue = this.getRowKey(row);
    this.setRowSelected(row, !this.selectedKeys.includes(rowKeyValue));
  }

  private setRowSelected(row: TRecord, isSelected: boolean): void {
    const rowKeyValue = this.getRowKey(row);
    const selected = new Set(this.selectedKeys);
    if (isSelected) {
      selected.add(rowKeyValue);
    } else {
      selected.delete(rowKeyValue);
    }
    this.selectedKeys = [...selected];
    this.emitSelectionChange();
  }

  private handleSelectAll(event: Event, rows: TRecord[]): void {
    const checked = (event.target as HTMLInputElement).checked;
    const selected = new Set(this.selectedKeys);

    for (const row of rows) {
      const rowKeyValue = this.getRowKey(row);
      if (checked) {
        selected.add(rowKeyValue);
      } else {
        selected.delete(rowKeyValue);
      }
    }

    this.selectedKeys = [...selected];
    this.emitSelectionChange();
  }

  private areAllVisibleRowsSelected(rows: TRecord[]): boolean {
    const selectableRows = rows.filter(
      (row) => getRowMeta(row)?.type == null || getRowMeta(row)?.type === "data",
    );
    return (
      selectableRows.length > 0 &&
      selectableRows.every((row) => this.selectedKeys.includes(this.getRowKey(row)))
    );
  }

  // ---- Pagination --------------------------------------------------------------

  private setPage(page: number): void {
    const totalPages = this.getTotalPages(
      this.getTotalRows(this.getProcessedRows(this.moduleContext)),
    );
    this.page = Math.max(1, Math.min(page, totalPages));
    this.emitPageChange();
  }

  private handlePageSizeChange = (event: Event): void => {
    this.pageSize = Number((event.target as HTMLSelectElement).value);
    this.page = 1;
    this.emitPageChange();
  };

  private emitPageChange(): void {
    this.dispatchGridEvent<DataGridPageChangeDetail>("loomi-page-change", {
      page: this.page,
      pageSize: this.pageSize,
    });
  }

  // ---- Row grouping / tree toggling (generic; modules react via onGridEvent) --

  private toggleRow(row: TRecord): void {
    const meta = getRowMeta(row);
    this.dispatchGridEvent<DataGridToggleRowDetail<TRecord>>("loomi-grid-toggle-row", {
      rowKey: this.getRowKey(row),
      row,
      expanded: !(meta?.expanded ?? false),
    });
  }

  private emitRowAction(
    row: TRecord,
    rowKeyValue: string,
    source: "pointer" | "keyboard",
    modifiers: { newTab?: boolean } = {},
  ): void {
    if (getRowMeta(row)) {
      return;
    }
    const href = this.rowHref?.(row) || undefined;
    const detail: DataGridRowActionDetail<TRecord> = { row, rowKey: rowKeyValue, source, href };
    const event = new CustomEvent("loomi-row-action", {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail,
    });
    this.dispatchEvent(event);
    for (const module of this.attachedModules) {
      module.onGridEvent?.("loomi-row-action", detail, this.moduleContext);
    }
    if (!href || event.defaultPrevented) return;
    if (modifiers.newTab) {
      window.open(href, "_blank", "noopener");
      return;
    }
    // Click the row's own anchor rather than assigning location, so a client-side router
    // listening for anchor clicks (via composedPath) can take the navigation over.
    const link = this.shadowRoot?.querySelector<HTMLAnchorElement>(
      `a.row-link[data-row-key="${CSS.escape(rowKeyValue)}"]`,
    );
    if (link) {
      this.followingRowLink = true;
      try {
        link.click();
      } finally {
        this.followingRowLink = false;
      }
    } else window.location.assign(href);
  }

  /** True when the click landed on something that handles clicks itself (a link, a button, a field). */
  private isInteractiveTarget(event: Event): boolean {
    for (const node of event.composedPath()) {
      if (node === event.currentTarget) return false;
      if (
        node instanceof HTMLElement &&
        node.matches(
          "a[href], button, input, select, textarea, label, [contenteditable], [role=button]",
        )
      ) {
        return true;
      }
    }
    return false;
  }

  private handleRowClick(event: MouseEvent, row: TRecord, rowKeyValue: string): void {
    if (this.followingRowLink) return;
    if (this.isInteractiveTarget(event)) {
      // The row link itself still reports the action (and lets a listener cancel it).
      const link = event.composedPath()[0];
      if (link instanceof Element && link.closest("a.row-link")) {
        const detail: DataGridRowActionDetail<TRecord> = {
          row,
          rowKey: rowKeyValue,
          source: "pointer",
          href: this.rowHref?.(row) || undefined,
        };
        const action = new CustomEvent("loomi-row-action", {
          bubbles: true,
          composed: true,
          cancelable: true,
          detail,
        });
        this.dispatchEvent(action);
        if (action.defaultPrevented) event.preventDefault();
      }
      return;
    }
    if (window.getSelection()?.toString()) return; // the user was selecting text
    this.emitRowAction(row, rowKeyValue, "pointer", {
      newTab: event.metaKey || event.ctrlKey || event.shiftKey,
    });
  }

  private handleRowAuxClick(event: MouseEvent, row: TRecord): void {
    if (event.button !== 1 || this.isInteractiveTarget(event)) return;
    const href = this.rowHref?.(row);
    if (href) window.open(href, "_blank", "noopener");
  }

  // ---- Row processing pipeline --------------------------------------------

  private getVisibleColumns(ctx: GridModuleContext<TRecord>): DataGridColumn<TRecord>[] {
    let columns = this.columns.filter((column) => !column.hidden);
    for (const module of this.attachedModules) {
      if (module.transformColumns) {
        columns = module.transformColumns(columns, ctx);
      }
    }
    return orderPinnedColumns(columns);
  }

  private getProcessedRows(ctx: GridModuleContext<TRecord>): TRecord[] {
    if (this.serverSide) {
      return this.data;
    }

    let rows = this.data;
    for (const module of this.attachedModules) {
      if ((module.stage ?? "filter") === "filter" && module.transformRows) {
        rows = module.transformRows(rows, ctx);
      }
    }

    rows = this.sortRows(rows);

    for (const module of this.attachedModules) {
      if (module.stage === "shape" && module.transformRows) {
        rows = module.transformRows(rows, ctx);
      }
    }

    return rows;
  }

  private sortRows(rows: TRecord[]): TRecord[] {
    if (!this.sort) {
      return rows;
    }

    const direction = this.sort.direction === "asc" ? 1 : -1;
    const sortKey = this.sort.key;

    return [...rows].sort((first, second) => {
      const firstValue = first[sortKey];
      const secondValue = second[sortKey];

      if (typeof firstValue === "number" && typeof secondValue === "number") {
        return (firstValue - secondValue) * direction;
      }

      return formatCellValue(firstValue).localeCompare(formatCellValue(secondValue)) * direction;
    });
  }

  private getPageRows(rows: TRecord[]): TRecord[] {
    if (this.serverSide || !this.pagination) {
      return rows;
    }
    const start = (this.page - 1) * this.pageSize;
    return rows.slice(start, start + this.pageSize);
  }

  private getTotalRows(processedRows: TRecord[]): number {
    return this.serverSide ? this.totalRows || this.data.length : processedRows.length;
  }

  private getTotalPages(totalRows: number): number {
    return Math.max(1, Math.ceil(totalRows / this.pageSize));
  }

  private getAlignClass(column: DataGridColumn<TRecord>): string {
    if (column.align === "center") {
      return "align-center";
    }
    if (column.align === "end") {
      return "align-end";
    }
    return "";
  }

  private getPinCellClass(column: DataGridColumn<TRecord>, pinLayout: ColumnPinLayout): string {
    const classes: string[] = [];
    if (column.pinned === "start") {
      classes.push("pinned-start");
      if (column.key === pinLayout.lastStartKey) {
        classes.push("pin-edge-start");
      }
    }
    if (column.pinned === "end") {
      classes.push("pinned-end");
      if (column.key === pinLayout.firstEndKey) {
        classes.push("pin-edge-end");
      }
    }
    return classes.join(" ");
  }

  private getPinCellStyle(column: DataGridColumn<TRecord>, pinLayout: ColumnPinLayout): string {
    const start = pinLayout.startOffsets.get(column.key);
    if (start != null) {
      return `left: ${start}px`;
    }
    const end = pinLayout.endOffsets.get(column.key);
    if (end != null) {
      return `right: ${end}px`;
    }
    return "";
  }

  // ---- DataGridHost surface (used by modules) ------------------------------

  getRowKey(row: TRecord): string {
    return resolveRowKey(row, this.rowKey);
  }

  dispatchGridEvent<TDetail>(name: string, detail: TDetail): void {
    this.dispatchEvent(new CustomEvent<TDetail>(name, { bubbles: true, composed: true, detail }));
    for (const module of this.attachedModules) {
      module.onGridEvent?.(name, detail, this.moduleContext);
    }
  }

  updateCellValue(rowKeyValue: string, columnKey: string, value: unknown): void {
    const index = this.data.findIndex((row) => this.getRowKey(row) === rowKeyValue);
    if (index === -1) {
      return;
    }

    const previousValue = (this.data[index] as DataGridRecord)[columnKey];
    const nextRow = { ...this.data[index], [columnKey]: value } as TRecord;
    const nextData = [...this.data];
    nextData[index] = nextRow;
    this.data = nextData;

    this.dispatchGridEvent<DataGridCellEditDetail<TRecord>>("loomi-cell-edit", {
      row: nextRow,
      rowKey: rowKeyValue,
      columnKey,
      previousValue,
      value,
    });
  }

  /** Rows currently rendered in the body (the visible page slice), in display order. */
  getRenderedRows(): TRecord[] {
    return this.renderedRows;
  }

  /**
   * Moves focus to a cell by its rendered row index and column key, focusing the
   * input inside it when the cell hosts one (inline editing's always-open mode).
   * Waits for pending renders — and a few more passes if the row isn't there yet —
   * so it can be called straight after `data` changes. Resolves `true` once focus
   * landed, `false` if the cell never rendered.
   */
  async focusCell(rowIndex: number, columnKey: string): Promise<boolean> {
    for (let attempt = 0; attempt < 5; attempt++) {
      await this.updateComplete;
      const colIndex = this.renderedColumns.findIndex((column) => column.key === columnKey);
      const cell =
        colIndex === -1
          ? null
          : this.shadowRoot?.querySelector<HTMLElement>(
              `td[data-row-index="${rowIndex}"][data-col-index="${colIndex}"]`,
            );
      if (cell) {
        this._activeCell = { rowIndex, columnIndex: colIndex };
        const input = cell.querySelector<HTMLInputElement>("input, textarea, select");
        const target = input ?? cell;
        target.focus();
        if (input instanceof HTMLInputElement && input.type === "text") {
          input.select();
        }
        this.requestUpdate();
        return true;
      }
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    return false;
  }

  private emitSelectionChange(): void {
    const selectedRows = this.data.filter((row) => this.selectedKeys.includes(this.getRowKey(row)));
    this.dispatchGridEvent<DataGridSelectionChangeDetail<TRecord>>("loomi-selection-change", {
      selectedKeys: this.selectedKeys,
      selectedRows,
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-data-grid": LoomiDataGrid;
  }

  // Only event names unique to the data grid are typed globally, with the
  // default record type. `loomi-page-change` and `loomi-selection-change` are
  // dispatched by other loomi components with different detail shapes, so they
  // are typed in `DataGridEventMap` (types.ts) instead — use that map for
  // record-typed listeners.
  interface HTMLElementEventMap {
    "loomi-sort-change": CustomEvent<DataGridSortChangeDetail>;
    "loomi-column-resize": CustomEvent<DataGridColumnResizeDetail>;
    "loomi-saved-view-change": CustomEvent<DataGridSavedViewChangeDetail>;
    "loomi-row-action": CustomEvent<DataGridRowActionDetail>;
    "loomi-cell-edit": CustomEvent<DataGridCellEditDetail>;
    "loomi-grid-toggle-row": CustomEvent<DataGridToggleRowDetail>;
    "loomi-export-request": CustomEvent<DataGridExportRequestDetail>;
  }
}
