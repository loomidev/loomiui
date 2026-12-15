import { css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import {
  LoomiElement,
  booleanAttribute,
  isLoomiColor,
  loomiDefaultText,
  loomiFormatNumber,
  loomiStyles,
  loomiT,
  numberFormatAttribute,
  type LoomiColor,
} from "@loomidev/core";
import { featuresOf, fitProjection, pathOf, shapesOf, tilesFor, type Projection } from "./geo.js";
import type { LoomiMapDatum, LoomiMapFeature, LoomiMapGeo, LoomiMapSelectDetail } from "./types.js";

const WIDTH = 640;
const PADDING = 12;
const DEFAULT_LABEL = "Map";
const MAX_ZOOM = 16;
/** Light to dark. `steps` picks evenly spaced entries. */
const RAMP = [100, 200, 300, 400, 500, 600, 700, 800, 900];

const paletteColor = (color: string, shade: number): string =>
  `var(--loomi-${color}-${shade}, var(--_loomi-${color}-${shade}-default))`;

interface Region {
  id: string;
  /** Middle of its drawn extent, in viewBox units: where arrow keys measure from. */
  center: [number, number];
  label: string;
  datum?: LoomiMapDatum;
  feature: LoomiMapFeature;
  path: string;
  points: [number, number][];
  /** Drawn from `features`, over the regions. */
  boundary: boolean;
}

/**
 * `<loomi-map>` — regions shaded by value, and boundaries drawn over them.
 *
 * Takes GeoJSON or TopoJSON, so it needs no map service or API key. `tile-url` adds a street
 * or satellite backdrop from a tile server you choose.
 *
 * With `selectable`, the regions are one tab stop: arrow keys move to the nearest region in
 * that direction, Home and End to the first and last.
 *
 * @fires loomi-map-select - A region was activated while `selectable`: `{ id, label, value, feature }`.
 * @csspart svg - The map drawing.
 * @csspart region - Each region from `geo`.
 * @csspart boundary - Each shape from `features`.
 * @csspart legend - The list of value ranges.
 * @csspart tooltip - The tooltip.
 * @cssprop --loomi-map-max-height - Tallest the drawing gets. Default: `32rem`.
 * @cssprop --loomi-map-stroke - Color of the lines between regions.
 * @cssprop --loomi-map-empty - Fill of regions with no value.
 */
@customElement("loomi-map")
export class LoomiMap extends LoomiElement {
  static override styles = loomiStyles(css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
    .canvas {
      position: relative;
      overflow: hidden;
      border-radius: var(--loomi-control-radius, var(--_loomi-control-radius-default));
    }
    svg.map {
      display: block;
      width: 100%;
      max-height: var(--loomi-map-max-height, 32rem);
    }
    svg.pannable {
      cursor: grab;
      touch-action: none;
    }
    .region,
    .boundary {
      stroke-linejoin: round;
      outline: none;
    }
    .region {
      stroke: var(--loomi-map-stroke, var(--loomi-surface, var(--_loomi-surface-default)));
      stroke-width: 1;
    }
    .boundary {
      stroke-width: 2;
    }
    .region:hover,
    .region:focus-visible,
    .region.selected,
    .boundary:hover,
    .boundary:focus-visible,
    .boundary.selected {
      stroke: var(--loomi-text, var(--_loomi-text-default));
      stroke-width: 2;
    }
    .region:focus-visible,
    .boundary:focus-visible {
      stroke: var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default));
      stroke-width: 3;
    }
    .selectable {
      cursor: pointer;
    }
    .tooltip {
      position: absolute;
      z-index: 1;
      max-width: 14rem;
      border: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
      border-radius: 0.375rem;
      background: var(--loomi-surface, var(--_loomi-surface-default));
      box-shadow: var(--loomi-shadow-elevated);
      color: var(--loomi-text, var(--_loomi-text-default));
      font-size: 0.75rem;
      line-height: 1.4;
      padding: 0.375rem 0.625rem;
      pointer-events: none;
      transform: translate(-50%, calc(-100% - 0.75rem));
    }
    .tooltip.below {
      transform: translate(-50%, 1.25rem);
    }
    .tooltip strong {
      display: block;
      font-weight: 600;
    }
    .zoom {
      position: absolute;
      top: 0.5rem;
      inset-inline-end: 0.5rem;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
      border-radius: 0.375rem;
      background: var(--loomi-surface, var(--_loomi-surface-default));
    }
    .zoom button {
      display: grid;
      width: 2rem;
      height: 2rem;
      place-items: center;
      border: 0;
      background: transparent;
      color: var(--loomi-text, var(--_loomi-text-default));
      cursor: pointer;
      padding: 0;
    }
    .zoom button + button {
      border-top: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
    }
    .zoom button:hover {
      background: var(--loomi-surface-hover, var(--_loomi-surface-hover-default));
    }
    .zoom button:disabled {
      cursor: default;
      opacity: 0.4;
    }
    .zoom button:focus-visible {
      outline: 2px solid var(--loomi-focus-ring-color, var(--_loomi-focus-ring-color-default));
      outline-offset: -2px;
    }
    .zoom svg {
      width: 1rem;
      height: 1rem;
    }
    .attribution {
      position: absolute;
      bottom: 0;
      inset-inline-end: 0;
      background: color-mix(
        in srgb,
        var(--loomi-surface, var(--_loomi-surface-default)) 80%,
        transparent
      );
      color: var(--loomi-text, var(--_loomi-text-default));
      font-size: 0.625rem;
      padding: 0.0625rem 0.375rem;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 1rem;
      margin: 0.75rem 0 0;
      padding: 0;
      color: var(--loomi-text-secondary, var(--_loomi-text-secondary-default));
      font-size: 0.75rem;
      list-style: none;
    }
    .legend li {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }
    .swatch {
      width: 0.875rem;
      height: 0.875rem;
      border: 1px solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
      border-radius: 0.1875rem;
    }
  `);

  /** The regions: GeoJSON, or TopoJSON. JSON in the attribute form. */
  @property({ type: Object }) geo: LoomiMapGeo | null = null;
  /** Which of a TopoJSON file's `objects` to draw. Defaults to the first. */
  @property({ attribute: "geo-object" }) geoObject = "";
  /** The value for each region. */
  @property({ type: Array }) data: LoomiMapDatum[] = [];
  /** GeoJSON shapes drawn over the regions, or on their own: field boundaries, routes, sites. */
  @property({ type: Object }) features: LoomiMapGeo | null = null;
  /** The feature property that `data` ids refer to. Defaults to the feature's own `id`. */
  @property({ attribute: "id-key" }) idKey = "";
  /** The feature property holding its name. */
  @property({ attribute: "label-key" }) labelKey = "name";
  @property() color: LoomiColor = "primary";
  /** How many shades the values are divided into, 2 to 9. */
  @property({ type: Number }) steps = 5;
  /** How values are written, as `Intl.NumberFormat` options. JSON in the attribute form. */
  @property({ attribute: "value-format", converter: numberFormatAttribute })
  valueFormat: Intl.NumberFormatOptions | null = null;
  /** Locale for number formatting and built-in text. Numbers default to the page's `lang`. */
  @property() locale = "";
  @property({ attribute: "show-legend", converter: booleanAttribute }) showLegend = true;
  @property({ attribute: "show-tooltip", converter: booleanAttribute }) showTooltip = true;
  /** Lets regions be chosen by click or keyboard, firing `loomi-map-select`. */
  @property({ converter: booleanAttribute }) selectable = false;
  /** The id of the chosen region. */
  @property() selected = "";
  /** Adds zoom buttons, and dragging once zoomed in. */
  @property({ converter: booleanAttribute }) zoomable = false;
  /**
   * A `{z}/{x}/{y}` raster tile address for a street or satellite backdrop. Visitors' browsers
   * request it directly, so follow that service's terms and fill in `attribution`.
   */
  @property({ attribute: "tile-url" }) tileUrl = "";
  /** Credit line for the tiles. */
  @property() attribution = "";
  /**
   * An area that must be in view at the start, as `[west, south, east, north]` in the same
   * coordinates as the shapes (longitude and latitude for GeoJSON). The view fits the shapes
   * and this area together, so a small farm can be shown with land around it.
   */
  @property({ type: Array }) bounds: [number, number, number, number] | null = null;
  /** Space kept around the shapes, as a percentage of the map's width. Default about 2. */
  @property({ type: Number }) padding: number | null = null;
  /**
   * The closest tile level the tile server has. Zooming in further enlarges those tiles
   * instead of asking for closer ones the server would send back blank.
   */
  @property({ attribute: "max-tile-zoom", type: Number }) maxTileZoom = 19;
  /** Names the map for assistive technology. */
  @property() label: string = DEFAULT_LABEL;

  @state() private active?: { region: Region; left: number; top: number };
  @state() private zoom = 1;
  @state() private center: [number, number] = [0, 0];
  /** The drawing's size on screen, to know how much shows beyond the viewBox. */
  @state() private box?: { width: number; height: number };
  /** The region that holds the map's one tab stop. */
  @state() private focusIndex = -1;
  private resizer?: ResizeObserver;
  @query("svg.map") private svgEl?: SVGSVGElement;

  private regions: Region[] = [];
  private projection: Projection = { project: () => [0, 0], width: WIDTH, height: WIDTH * 0.6 };
  private range: [number, number] = [0, 0];
  private drag?: { x: number; y: number; center: [number, number]; moved: boolean };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (
      ["geo", "geoObject", "features", "data", "idKey", "labelKey", "bounds", "padding"].some(
        (key) => changed.has(key as keyof LoomiMap),
      )
    ) {
      this.layoutRegions(
        ["geo", "geoObject", "features", "bounds", "padding"].some((key) =>
          changed.has(key as keyof LoomiMap),
        ),
      );
    }
  }

  protected override updated(): void {
    const svgEl = this.svgEl;
    if (!svgEl || typeof ResizeObserver !== "function" || this.resizer) return;
    this.resizer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height && (width !== this.box?.width || height !== this.box?.height)) {
        this.box = { width, height };
      }
    });
    this.resizer.observe(svgEl);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizer?.disconnect();
    this.resizer = undefined;
  }

  private layoutRegions(refit: boolean): void {
    const byId = new Map((this.data ?? []).map((datum) => [String(datum.id), datum]));
    const sources = [
      ...featuresOf(this.geo, this.geoObject).map((feature) => ({ feature, boundary: false })),
      ...featuresOf(this.features).map((feature) => ({ feature, boundary: true })),
    ].map((source) => ({ ...source, shapes: shapesOf(source.feature.geometry) }));

    const extra: ReturnType<typeof shapesOf>[] = [];
    const b = this.bounds;
    if (Array.isArray(b) && b.length === 4 && b.every((n) => Number.isFinite(Number(n)))) {
      const [west, south, east, north] = b.map(Number);
      extra.push({
        rings: [],
        lines: [],
        points: [
          [west, south],
          [east, north],
        ] as [number, number][],
      });
    }
    const padding =
      this.padding === null || !Number.isFinite(Number(this.padding))
        ? PADDING
        : Math.max(0, Math.min(40, Number(this.padding))) * (WIDTH / 100);
    this.projection = fitProjection(
      [...sources.map((source) => source.shapes), ...extra],
      WIDTH,
      padding,
    );
    this.regions = sources.map(({ feature, boundary, shapes }, index) => {
      const properties = feature.properties ?? {};
      const key = (this.idKey && properties[this.idKey]) || (feature.id ?? properties.id);
      const id = String(key ?? index);
      const datum = byId.get(id);
      const drawn = [...shapes.rings.flat(), ...shapes.lines.flat(), ...shapes.points].map((p) =>
        this.projection.project(p),
      );
      const xs = drawn.map((p) => p[0]);
      const ys = drawn.map((p) => p[1]);
      const center: [number, number] = drawn.length
        ? [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
        : [0, 0];
      return {
        id,
        center,
        label: datum?.label ?? String(properties[this.labelKey] ?? id),
        datum,
        feature,
        path: pathOf(shapes, this.projection),
        points: shapes.points.map((point) => this.projection.project(point)),
        boundary,
      };
    });

    const values = this.regions.flatMap((r) => (r.datum ? [r.datum.value] : []));
    this.range = values.length ? [Math.min(...values), Math.max(...values)] : [0, 0];
    this.active = undefined;
    if (this.focusIndex >= this.regions.length) this.focusIndex = -1;
    if (refit) this.resetView();
  }

  private get stepCount(): number {
    return Math.max(2, Math.min(RAMP.length, Math.round(this.steps) || 5));
  }

  private stepColor(step: number): string {
    const color = isLoomiColor(this.color) ? this.color : "primary";
    const index = Math.round((step / (this.stepCount - 1)) * (RAMP.length - 1));
    return paletteColor(color, RAMP[index]);
  }

  private stepOf(value: number): number {
    const [min, max] = this.range;
    // One distinct value gives no scale to place it on, so use the middle shade.
    if (max === min) return Math.floor(this.stepCount / 2);
    const step = Math.floor(((value - min) / (max - min)) * this.stepCount);
    return Math.min(this.stepCount - 1, Math.max(0, step));
  }

  private fillFor({ datum, boundary }: Region): string {
    if (datum?.color)
      return isLoomiColor(datum.color) ? paletteColor(datum.color, 500) : datum.color;
    if (datum) return this.stepColor(this.stepOf(datum.value));
    return boundary
      ? paletteColor(isLoomiColor(this.color) ? this.color : "primary", 500)
      : "var(--loomi-map-empty, var(--loomi-surface-hover, var(--_loomi-surface-hover-default)))";
  }

  private format(value: number): string {
    return loomiFormatNumber(value, this.valueFormat, this.locale);
  }

  private valueText(region: Region): string {
    if (region.datum) return this.format(region.datum.value);
    // A boundary with no value is just a shape; only a region reads as missing its number.
    return region.boundary ? "" : loomiT("map.noData", {}, this.locale);
  }

  // --- view ---

  private get view(): { x: number; y: number; width: number; height: number } {
    const width = this.projection.width / this.zoom;
    const height = this.projection.height / this.zoom;
    return { x: this.center[0] - width / 2, y: this.center[1] - height / 2, width, height };
  }

  /**
   * What the drawing actually shows. When its box on screen is wider or taller than the
   * viewBox (a capped height, say), the SVG shows more than the viewBox at the sides, and
   * tiles must cover that too.
   */
  private get visibleArea(): { x: number; y: number; width: number; height: number } {
    const view = this.view;
    const box = this.box;
    if (!box) return view;
    const scale = Math.min(box.width / view.width, box.height / view.height);
    const width = box.width / scale;
    const height = box.height / scale;
    return {
      x: view.x - (width - view.width) / 2,
      y: view.y - (height - view.height) / 2,
      width,
      height,
    };
  }

  private moveTo([x, y]: [number, number]): void {
    const { width, height } = this.projection;
    const halfW = width / this.zoom / 2;
    const halfH = height / this.zoom / 2;
    this.center = [
      Math.max(halfW, Math.min(width - halfW, x)),
      Math.max(halfH, Math.min(height - halfH, y)),
    ];
  }

  private zoomBy(factor: number): void {
    this.zoom = Math.max(1, Math.min(MAX_ZOOM, this.zoom * factor));
    this.moveTo(this.center);
    this.active = undefined;
  }

  zoomIn(): void {
    this.zoomBy(2);
  }

  zoomOut(): void {
    this.zoomBy(0.5);
  }

  /** Shows the whole map again. */
  resetView(): void {
    this.zoom = 1;
    this.center = [this.projection.width / 2, this.projection.height / 2];
  }

  private onPointerDown = (event: PointerEvent): void => {
    this.drag = undefined;
    if (!this.zoomable || this.zoom === 1 || event.button !== 0) return;
    this.drag = { x: event.clientX, y: event.clientY, center: this.center, moved: false };
  };

  private onPointerMove = (event: PointerEvent): void => {
    const { drag, svgEl } = this;
    if (!drag || !svgEl || event.buttons === 0) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      this.active = undefined;
      svgEl.setPointerCapture(event.pointerId);
    }
    const unitsPerPixel = this.view.width / (svgEl.getBoundingClientRect().width || 1);
    this.moveTo([drag.center[0] - dx * unitsPerPixel, drag.center[1] - dy * unitsPerPixel]);
  };

  private onPointerUp = (): void => {
    // Cleared after the click that follows, so letting go of a drag doesn't select a region.
    setTimeout(() => (this.drag = undefined));
  };

  // --- regions ---

  private showTip(region: Region, clientX: number, clientY: number): void {
    if (!this.showTooltip || this.drag?.moved) return;
    const box = this.svgEl?.parentElement?.getBoundingClientRect();
    if (!box) return;
    this.active = { region, left: clientX - box.left, top: clientY - box.top };
  }

  private onRegionFocus(region: Region, event: FocusEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    this.showTip(region, box.left + box.width / 2, box.top + box.height / 2);
  }

  private hideTip = (): void => {
    this.active = undefined;
  };

  private select(region: Region): void {
    if (!this.selectable || this.drag?.moved) return;
    this.selected = region.id;
    this.dispatchEvent(
      new CustomEvent<LoomiMapSelectDetail>("loomi-map-select", {
        bubbles: true,
        composed: true,
        detail: {
          id: region.id,
          label: region.label,
          value: region.datum?.value,
          feature: region.feature,
        },
      }),
    );
  }

  /** The region holding the tab stop: the last one focused, else the chosen one, else the first. */
  private get tabStop(): number {
    if (this.focusIndex >= 0) return this.focusIndex;
    const chosen = this.regions.findIndex((r) => r.id === this.selected);
    return chosen >= 0 ? chosen : 0;
  }

  private onRegionKey(region: Region, event: KeyboardEvent): void {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.select(region);
      return;
    }
    const index = this.regions.indexOf(region);
    const next = this.neighbour(index, event.key);
    if (next === undefined) return;
    event.preventDefault();
    this.focusRegion(next);
  }

  /** The region an arrow key leads to: the nearest one that way, favouring a straight line. */
  private neighbour(index: number, key: string): number | undefined {
    if (key === "Home") return 0;
    if (key === "End") return this.regions.length - 1;
    const direction = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    }[key];
    if (!direction) return undefined;
    const [cx, cy] = this.regions[index].center;
    let best: number | undefined;
    let bestScore = Infinity;
    this.regions.forEach((other, i) => {
      if (i === index) return;
      const dx = other.center[0] - cx;
      const dy = other.center[1] - cy;
      const along = dx * direction[0] + dy * direction[1];
      if (along <= 0.001) return;
      const across = Math.abs(dx * direction[1] - dy * direction[0]);
      const score = along + across * 2;
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    });
    return best ?? index;
  }

  private async focusRegion(index: number): Promise<void> {
    this.focusIndex = index;
    // Zoomed in, bring it into view first: focusing it off-screen would leave nothing to see.
    if (this.zoom > 1) {
      const { x, y, width, height } = this.view;
      const [rx, ry] = this.regions[index].center;
      if (rx < x || rx > x + width || ry < y || ry > y + height) this.moveTo([rx, ry]);
    }
    await this.updateComplete;
    this.renderRoot.querySelectorAll<SVGGElement>("g[data-index]")[index]?.focus();
  }

  private renderRegion(region: Region, index: number) {
    const isSelected = this.selectable && this.selected !== "" && this.selected === region.id;
    const fill = this.fillFor(region);
    const classes = [
      region.boundary ? "boundary" : "region",
      this.selectable ? "selectable" : "",
      isSelected ? "selected" : "",
    ].join(" ");
    const value = this.valueText(region);
    return svg`<g
      class=${classes}
      part=${region.boundary ? "boundary" : "region"}
      role=${this.selectable ? "button" : "img"}
      data-index=${index}
      tabindex=${this.selectable ? (index === this.tabStop ? "0" : "-1") : nothing}
      aria-label=${value ? `${region.label}: ${value}` : region.label}
      aria-pressed=${this.selectable ? String(isSelected) : nothing}
      fill=${fill}
      fill-opacity=${region.boundary ? 0.35 : this.tileUrl ? 0.7 : 1}
      stroke=${region.boundary ? fill : nothing}
      @pointermove=${(e: PointerEvent) => this.showTip(region, e.clientX, e.clientY)}
      @pointerleave=${this.hideTip}
      @focus=${(e: FocusEvent) => {
        this.focusIndex = index;
        this.onRegionFocus(region, e);
      }}
      @blur=${this.hideTip}
      @click=${() => this.select(region)}
      @keydown=${(e: KeyboardEvent) => this.onRegionKey(region, e)}
    >
      <path d=${region.path} fill-rule="evenodd" vector-effect="non-scaling-stroke"></path>
      ${region.points.map(
        ([x, y]) =>
          svg`<circle cx=${x} cy=${y} r=${6 / this.zoom} fill-opacity="1" vector-effect="non-scaling-stroke"></circle>`,
      )}
    </g>`;
  }

  private renderTiles() {
    const { world } = this.projection;
    if (!this.tileUrl || !world || !this.regions.length) return nothing;
    return tilesFor(
      this.tileUrl,
      world,
      { ...this.visibleArea, scale: this.zoom },
      this.maxTileZoom,
    ).map(
      (tile) =>
        // The sliver of overlap hides hairline seams between tiles.
        svg`<image href=${tile.url} x=${tile.x} y=${tile.y} width=${tile.size * 1.002} height=${tile.size * 1.002} preserveAspectRatio="none"></image>`,
    );
  }

  private renderZoom(): TemplateResult | typeof nothing {
    if (!this.zoomable) return nothing;
    const button = (key: string, path: string, action: () => void, disabled: boolean) => html`
      <button
        type="button"
        aria-label=${loomiT(`map.${key}`, {}, this.locale)}
        ?disabled=${disabled}
        @click=${action}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d=${path} stroke-linecap="round" stroke-linejoin="round"></path>
        </svg>
      </button>
    `;
    return html`<div class="zoom">
      ${button("zoomIn", "M12 5v14M5 12h14", () => this.zoomIn(), this.zoom >= MAX_ZOOM)}
      ${button("zoomOut", "M5 12h14", () => this.zoomOut(), this.zoom <= 1)}
      ${button("reset", "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", () => this.resetView(), this.zoom <= 1)}
    </div>`;
  }

  private renderLegend(): TemplateResult | typeof nothing {
    const shaded = this.regions.some((region) => region.datum && !region.datum.color);
    if (!this.showLegend || !shaded) return nothing;
    const [min, max] = this.range;
    const width = (max - min) / this.stepCount;
    const rows =
      max === min
        ? [{ color: this.stepColor(this.stepOf(min)), text: this.format(min) }]
        : Array.from({ length: this.stepCount }, (_, step) => ({
            color: this.stepColor(step),
            text: `${this.format(min + step * width)} – ${this.format(min + (step + 1) * width)}`,
          }));
    const hasEmpty = this.regions.some((region) => !region.boundary && !region.datum);
    return html`<ul class="legend" part="legend">
      ${rows.map(
        (row) =>
          html`<li><span class="swatch" style="background:${row.color}"></span>${row.text}</li>`,
      )}
      ${
        hasEmpty
          ? html`<li>
              <span
                class="swatch"
                style="background:var(--loomi-map-empty, var(--loomi-surface-hover, var(--_loomi-surface-hover-default)))"
              ></span
              >${loomiT("map.noData", {}, this.locale)}
            </li>`
          : nothing
      }
    </ul>`;
  }

  override render(): TemplateResult {
    const { x, y, width, height } = this.view;
    const tip = this.active;
    const tipValue = tip ? this.valueText(tip.region) : "";
    return html`
      <div class="canvas">
        <svg
          class="map${this.zoomable && this.zoom > 1 ? " pannable" : ""}"
          part="svg"
          viewBox="${x} ${y} ${width} ${height}"
          role="group"
          aria-label=${loomiDefaultText(this.label, DEFAULT_LABEL, "map.label", this.locale)}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
        >
          ${this.renderTiles()} ${this.regions.map((region, index) => this.renderRegion(region, index))}
        </svg>
        ${this.renderZoom()}
        ${this.attribution ? html`<div class="attribution">${this.attribution}</div>` : nothing}
        ${
          tip
            ? html`<div
                class="tooltip${tip.top < 64 ? " below" : ""}"
                part="tooltip"
                aria-hidden="true"
                style="left:${tip.left}px;top:${tip.top}px"
              >
                <strong>${tip.region.label}</strong>${tipValue}
              </div>`
            : nothing
        }
      </div>
      ${this.renderLegend()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-map": LoomiMap;
  }
  interface HTMLElementEventMap {
    "loomi-map-select": CustomEvent<LoomiMapSelectDetail>;
  }
}
