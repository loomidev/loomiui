import { html, fixture, expect, oneEvent } from "@open-wc/testing";
import "../dist/loomi-data-grid.js";
import type { LoomiDataGrid } from "../dist/index.js";
import { filteringModule } from "../dist/modules/filtering.js";
import { exportModule } from "../dist/modules/export.js";
import { rowGroupingModule } from "../dist/modules/row-grouping.js";
import { inlineEditingModule } from "../dist/modules/inline-editing.js";
import { savedViewsModule } from "../dist/modules/saved-views.js";
import { virtualScrollingModule } from "../dist/modules/virtual-scrolling.js";

interface Person extends Record<string, unknown> {
  id: string;
  name: string;
  age: number;
  department: string;
}

const people: Person[] = [
  { id: "1", name: "Ama", age: 32, department: "Engineering" },
  { id: "2", name: "Kojo", age: 28, department: "Engineering" },
  { id: "3", name: "Zainab", age: 41, department: "Sales" },
  { id: "4", name: "Yaw", age: 24, department: "Sales" },
];

const columns = [
  { key: "name", label: "Name", sortable: true, editable: true, filterable: true },
  { key: "age", label: "Age", sortable: true, align: "end" as const },
  { key: "department", label: "Department" },
];

async function renderGrid(overrides: Partial<LoomiDataGrid<Person>> = {}) {
  const el = await fixture<LoomiDataGrid<Person>>(html`<loomi-data-grid></loomi-data-grid>`);
  el.columns = columns;
  el.data = people;
  Object.assign(el, overrides);
  await el.updateComplete;
  return el;
}

describe("loomi-data-grid (core)", () => {
  it("renders a header cell per column and a data row per record", async () => {
    const el = await renderGrid();
    const headers = el.shadowRoot!.querySelectorAll("thead th");
    const rows = el.shadowRoot!.querySelectorAll("tbody tr");
    expect(headers).to.have.length(3);
    expect(rows).to.have.length(4);
  });

  it("sorts ascending then descending then back to unsorted on repeated header clicks", async () => {
    const el = await renderGrid();
    const nameHeaderButton = el.shadowRoot!.querySelector(".sort-button") as HTMLButtonElement;

    nameHeaderButton.click();
    await el.updateComplete;
    expect(el.sort).to.deep.equal({ key: "name", direction: "asc" });
    let firstRowName = el.shadowRoot!.querySelector("tbody tr td")!.textContent!.trim();
    expect(firstRowName).to.equal("Ama");

    nameHeaderButton.click();
    await el.updateComplete;
    expect(el.sort).to.deep.equal({ key: "name", direction: "desc" });
    firstRowName = el.shadowRoot!.querySelector("tbody tr td")!.textContent!.trim();
    expect(firstRowName).to.equal("Zainab");

    nameHeaderButton.click();
    await el.updateComplete;
    expect(el.sort).to.equal(null);
  });

  it("paginates rows and emits loomi-page-change", async () => {
    const el = await renderGrid({ pageSize: 2 });
    expect(el.shadowRoot!.querySelectorAll("tbody tr")).to.have.length(2);

    const nextButton = [...el.shadowRoot!.querySelectorAll(".pagination button")].find(
      (button) => button.textContent?.trim() === "Next",
    ) as HTMLButtonElement;

    const eventPromise = oneEvent(el, "loomi-page-change");
    nextButton.click();
    const event = await eventPromise;
    expect(event.detail.page).to.equal(2);
    await el.updateComplete;
    expect(el.page).to.equal(2);
  });

  it("selects rows via checkboxes and emits loomi-selection-change", async () => {
    const el = await renderGrid({ selectable: true });
    const firstRowCheckbox = el.shadowRoot!.querySelector(
      "tbody tr input[type=checkbox]",
    ) as HTMLInputElement;

    const eventPromise = oneEvent(el, "loomi-selection-change");
    firstRowCheckbox.click();
    const event = await eventPromise;
    expect(event.detail.selectedKeys).to.deep.equal(["1"]);
    expect(el.selectedKeys).to.deep.equal(["1"]);
  });

  it("supports keyboard navigation between cells and Enter for row actions", async () => {
    const el = await renderGrid();
    const table = el.shadowRoot!.querySelector("table")!;
    const firstCell = el.shadowRoot!.querySelector(
      'td[data-row-index="0"][data-col-index="0"]',
    ) as HTMLElement;
    firstCell.focus();

    table.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(
      el
        .shadowRoot!.querySelector('td[data-row-index="0"][data-col-index="1"]')!
        .getAttribute("data-active-cell"),
    ).to.equal("true");

    const rowActionPromise = oneEvent(el, "loomi-row-action");
    table.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }),
    );
    const rowActionEvent = await rowActionPromise;
    expect((rowActionEvent.detail.row as Person).id).to.equal("1");
  });

  it("renders custom cell content via column.cellRenderer", async () => {
    const el = await renderGrid({
      columns: [
        ...columns,
        {
          key: "id",
          label: "Badge",
          cellRenderer: ({ value }) => html`<span class="badge">#${value}</span>`,
        },
      ],
    });
    expect(el.shadowRoot!.querySelector(".badge")!.textContent).to.equal("#1");
  });

  it("renders a resize handle for resizable columns and emits loomi-column-resize", async () => {
    const el = await renderGrid();
    const handle = el.shadowRoot!.querySelector(".resize-handle") as HTMLElement;
    expect(handle).to.exist;

    handle.setPointerCapture = () => {};
    const eventPromise = oneEvent(el, "loomi-column-resize");
    handle.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 100, pointerId: 1, bubbles: true }),
    );
    handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 140, pointerId: 1 }));
    handle.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1 }));
    const event = await eventPromise;
    expect(event.detail.key).to.equal("name");
  });

  it("applies sticky pinning classes for start- and end-pinned columns", async () => {
    const el = await renderGrid({
      columns: [
        { key: "name", label: "Name", pinned: "start", width: "120px" },
        { key: "age", label: "Age", align: "end" as const },
        { key: "department", label: "Department", pinned: "end", width: "140px" },
      ],
    });

    expect(el.shadowRoot!.querySelector("th.pinned-start")).to.exist;
    expect(el.shadowRoot!.querySelector("th.pinned-end")).to.exist;
    expect(el.shadowRoot!.querySelector("td.pinned-start")!.getAttribute("style")).to.include(
      "left:",
    );
    expect(el.shadowRoot!.querySelector("td.pinned-end")!.getAttribute("style")).to.include(
      "right:",
    );
  });

  it("pins the selection column when selectable is enabled", async () => {
    const el = await renderGrid({ selectable: true });
    expect(el.shadowRoot!.querySelector("th.pin-select-column")).to.exist;
    expect(el.shadowRoot!.querySelector("td.pin-select-column")).to.exist;
  });
});

describe("loomi-data-grid modules", () => {
  it("filteringModule narrows rows with the global search box", async () => {
    const el = await renderGrid({ modules: [filteringModule()] });
    const searchInput = el.shadowRoot!.querySelector('input[type="search"]') as HTMLInputElement;

    searchInput.value = "zainab";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    await el.updateComplete;

    const rows = el.shadowRoot!.querySelectorAll("tbody tr");
    expect(rows).to.have.length(1);
    expect(rows[0].textContent).to.include("Zainab");
  });

  it("exportModule renders an export button and dispatches loomi-export-request", async () => {
    const el = await renderGrid({ modules: [exportModule({ formats: ["json"] })] });
    const button = el.shadowRoot!.querySelector(".toolbar button") as HTMLButtonElement;
    expect(button.textContent).to.include("JSON");

    const eventPromise = oneEvent(el, "loomi-export-request");
    button.click();
    const event = await eventPromise;
    expect(event.detail.rows).to.have.length(4);
  });

  it("rowGroupingModule groups rows and toggles collapse/expand", async () => {
    const el = await renderGrid({ modules: [rowGroupingModule({ groupBy: "department" })] });
    let groupRows = el.shadowRoot!.querySelectorAll("tr.loomi-grid-row-group");
    expect(groupRows).to.have.length(2);

    const firstToggle = el.shadowRoot!.querySelector(".group-toggle") as HTMLButtonElement;
    firstToggle.click();
    await el.updateComplete;

    groupRows = el.shadowRoot!.querySelectorAll("tr.loomi-grid-row-group");
    expect(groupRows[0].getAttribute("aria-expanded")).to.equal(null);
    expect(groupRows.length).to.equal(2);
  });

  it("inlineEditingModule edits a cell and emits loomi-cell-edit", async () => {
    const el = await renderGrid({ modules: [inlineEditingModule()] });
    const firstCell = el.shadowRoot!.querySelector(
      'td[data-row-index="0"][data-col-index="0"]',
    ) as HTMLElement;

    firstCell.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    await el.updateComplete;

    const input = el.shadowRoot!.querySelector(
      'td[data-row-index="0"][data-col-index="0"] input',
    ) as HTMLInputElement;
    expect(input).to.exist;
    input.value = "Amara";

    const eventPromise = oneEvent(el, "loomi-cell-edit");
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    const event = await eventPromise;
    expect(event.detail.value).to.equal("Amara");
    expect(el.data[0].name).to.equal("Amara");
  });

  it("inlineEditingModule focuses and selects the editor it opens", async () => {
    // Regression: `ref` runs before Lit inserts the input, so focusing from
    // there was a no-op on a disconnected node and the editor opened unusable —
    // it rendered, but keystrokes went to the cell instead.
    const el = await renderGrid({ modules: [inlineEditingModule()] });
    const firstCell = el.shadowRoot!.querySelector(
      'td[data-row-index="0"][data-col-index="0"]',
    ) as HTMLElement;

    firstCell.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    const input = el.shadowRoot!.querySelector(
      'td[data-row-index="0"][data-col-index="0"] input',
    ) as HTMLInputElement;
    expect(input).to.exist;
    expect(el.shadowRoot!.activeElement).to.equal(input);
    expect(input.selectionStart).to.equal(0);
    expect(input.selectionEnd).to.equal(input.value.length);
  });

  describe("inlineEditingModule mode: 'always'", () => {
    const editableColumns = [
      { key: "name", label: "Name", editable: true },
      { key: "department", label: "Department", editable: true },
      { key: "age", label: "Age" },
    ];

    async function alwaysGrid() {
      return renderGrid({
        columns: editableColumns,
        modules: [inlineEditingModule({ mode: "always" })],
      });
    }

    const inputAt = (el: LoomiDataGrid<Person>, row: number, col: number) =>
      el.shadowRoot!.querySelector<HTMLInputElement>(
        `td[data-row-index="${row}"][data-col-index="${col}"] input`,
      );

    it("renders a permanent input in every editable cell, focusable on click", async () => {
      const el = await alwaysGrid();
      for (let row = 0; row < people.length; row++) {
        for (const col of [0, 1]) {
          const input = inputAt(el, row, col)!;
          expect(input, `cell ${row},${col}`).to.exist;
          input.focus();
          expect(el.shadowRoot!.activeElement).to.equal(input);
        }
        expect(inputAt(el, row, 2)).to.equal(null);
      }
    });

    it("applies a column's inputType, inputMode, placeholder and autocomplete to every input", async () => {
      const el = await renderGrid({
        columns: [
          {
            key: "name",
            label: "Name",
            editable: true,
            inputType: "tel",
            inputMode: "tel",
            placeholder: "024 000 0000",
            autocomplete: "tel",
          },
          { key: "department", label: "Department", editable: true },
        ],
        modules: [inlineEditingModule({ mode: "always" })],
      });
      for (let row = 0; row < people.length; row++) {
        const input = inputAt(el, row, 0)!;
        expect(input.type).to.equal("tel");
        expect(input.getAttribute("inputmode")).to.equal("tel");
        expect(input.placeholder).to.equal("024 000 0000");
        expect(input.getAttribute("autocomplete")).to.equal("tel");
        expect(input.getAttribute("part")).to.equal("cell-input");
        // A column without config keeps the plain defaults.
        expect(inputAt(el, row, 1)!.type).to.equal("text");
        expect(inputAt(el, row, 1)!.hasAttribute("inputmode")).to.equal(false);
      }
    });

    it("marks inputs invalid and adds cellClass per row", async () => {
      const el = await renderGrid({
        columns: [
          {
            key: "name",
            label: "Name",
            editable: true,
            invalid: (row: Person) => row.name === "Zainab",
            cellClass: (row: Person) => (row.age > 40 ? "senior" : undefined),
          },
        ],
        modules: [inlineEditingModule({ mode: "always" })],
      });
      const bad = inputAt(el, 2, 0)!;
      const ok = inputAt(el, 0, 0)!;
      expect(bad.getAttribute("aria-invalid")).to.equal("true");
      expect(bad.classList.contains("is-invalid")).to.equal(true);
      expect(bad.getAttribute("part")).to.equal("cell-input cell-input-invalid");
      expect(bad.classList.contains("senior")).to.equal(true);
      // The grid actually styles it, not just tags it.
      expect(getComputedStyle(bad).boxShadow).to.not.equal("none");
      expect(ok.hasAttribute("aria-invalid")).to.equal(false);
      expect(getComputedStyle(ok).boxShadow).to.equal("none");
    });

    it("Enter moves down, ArrowUp moves up, and focusCell waits for a new row", async () => {
      const el = await alwaysGrid();
      const first = inputAt(el, 0, 0)!;
      first.focus();
      first.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(el.shadowRoot!.activeElement).to.equal(inputAt(el, 1, 0));

      inputAt(el, 1, 0)!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(el.shadowRoot!.activeElement).to.equal(inputAt(el, 0, 0));

      el.data = [...el.data, { id: "5", name: "Efua", age: 30, department: "Ops" }];
      const landed = await el.focusCell(4, "name");
      expect(landed).to.equal(true);
      expect(el.shadowRoot!.activeElement).to.equal(inputAt(el, 4, 0));
    });

    it("pasting three lines fills three rows and emits three loomi-cell-edit events", async () => {
      const el = await alwaysGrid();
      const events: CustomEvent[] = [];
      el.addEventListener("loomi-cell-edit", (event) => events.push(event as CustomEvent));

      // A constructed ClipboardEvent loses `clipboardData` in Firefox, so attach it by hand.
      const paste = new Event("paste", { bubbles: true, cancelable: true });
      Object.defineProperty(paste, "clipboardData", {
        value: { getData: () => "One\nTwo\nThree" },
      });
      inputAt(el, 0, 0)!.dispatchEvent(paste);
      await el.updateComplete;

      expect(events.length).to.equal(3);
      expect(el.data.slice(0, 3).map((row) => row.name)).to.deep.equal(["One", "Two", "Three"]);
    });
  });

  it("virtualScrollingModule re-windows on the first scroll after render", async () => {
    // Regression: the module attached its scroll listener from `renderBody`,
    // which first runs before `.grid-wrap` exists, so nothing listened until an
    // unrelated second render happened to attach it.
    //
    // Everything is bound in the fixture template rather than assigned
    // afterwards, so the grid renders exactly once before the scroll — assigning
    // properties post-render forces the extra pass that masks this bug.
    const many = Array.from({ length: 500 }, (_, index) => ({
      id: String(index),
      name: `Person ${index}`,
      age: 20 + (index % 40),
      department: index % 2 ? "Sales" : "Engineering",
    }));
    const el = await fixture<LoomiDataGrid<Person>>(html`
      <loomi-data-grid
        .columns=${columns}
        .data=${many}
        .modules=${[virtualScrollingModule<Person>({ rowHeight: 40 })]}
        .pagination=${false}
        max-height="200px"
      ></loomi-data-grid>
    `);
    await el.updateComplete;

    const firstRowText = () =>
      el.shadowRoot!.querySelector("tbody tr td")?.textContent?.trim() ?? "";
    const before = firstRowText();

    const wrap = el.shadowRoot!.querySelector(".grid-wrap") as HTMLElement;
    wrap.scrollTop = 4000;
    wrap.dispatchEvent(new Event("scroll"));
    await el.updateComplete;

    expect(el.shadowRoot!.querySelectorAll("tbody tr").length).to.be.lessThan(many.length);
    expect(firstRowText()).to.not.equal(before);
  });

  it("savedViewsModule applies a preset and emits loomi-saved-view-change", async () => {
    const el = await renderGrid({
      modules: [
        filteringModule(),
        savedViewsModule({
          views: [
            { id: "sales", label: "Sales team", filters: [{ key: "department", value: "Sales" }] },
          ],
        }),
      ],
    });

    const select = el.shadowRoot!.querySelector(
      'select[aria-label="Saved view"]',
    ) as HTMLSelectElement;
    expect(select).to.exist;

    const eventPromise = oneEvent(el, "loomi-saved-view-change");
    select.value = "sales";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    const event = await eventPromise;
    await el.updateComplete;

    expect(event.detail.viewId).to.equal("sales");
    const rows = el.shadowRoot!.querySelectorAll("tbody tr");
    expect(rows).to.have.length(2);
    expect(rows[0].textContent).to.include("Zainab");
  });

  it("savedViewsModule applies activeViewId on attach when listed after filteringModule", async () => {
    const el = await renderGrid({
      modules: [
        filteringModule(),
        savedViewsModule({
          views: [
            { id: "sales", label: "Sales team", filters: [{ key: "department", value: "Sales" }] },
          ],
          activeViewId: "sales",
        }),
      ],
    });

    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    const rows = el.shadowRoot!.querySelectorAll("tbody tr");
    expect(rows).to.have.length(2);
  });
});

describe("loomi-data-grid (grid semantics)", () => {
  it("exposes the table as an interactive grid", async () => {
    const el = await renderGrid();
    // Arrow-key cell navigation makes this a grid widget, not a static table: the two
    // are announced differently and put screen readers in different reading modes.
    expect(el.shadowRoot!.querySelector("table")!.getAttribute("role")).to.equal("grid");
  });

  it("reports sort state through aria-sort rather than the glyph alone", async () => {
    const el = await renderGrid();
    const headers = Array.from(el.shadowRoot!.querySelectorAll("th"));
    const nameHeader = headers.find((h) => h.textContent!.includes("Name"))!;
    expect(nameHeader.getAttribute("aria-sort")).to.equal("none");

    (nameHeader.querySelector(".sort-button") as HTMLButtonElement).click();
    await el.updateComplete;
    expect(nameHeader.getAttribute("aria-sort")).to.equal("ascending");

    (nameHeader.querySelector(".sort-button") as HTMLButtonElement).click();
    await el.updateComplete;
    expect(nameHeader.getAttribute("aria-sort")).to.equal("descending");
  });

  it("hides the decorative sort glyph from assistive technology", async () => {
    const el = await renderGrid();
    for (const indicator of el.shadowRoot!.querySelectorAll(".sort-indicator")) {
      expect(indicator.getAttribute("aria-hidden")).to.equal("true");
    }
  });

  it("leaves aria-sort off columns that cannot be sorted", async () => {
    const el = await renderGrid();
    const headers = Array.from(el.shadowRoot!.querySelectorAll("th"));
    const plain = headers.find((h) => h.textContent!.includes("Department"))!;
    expect(plain.hasAttribute("aria-sort")).to.be.false;
  });

  it("marks selected rows with aria-selected when selection is enabled", async () => {
    const el = await renderGrid({ selectable: true } as Partial<LoomiDataGrid<Person>>);
    const rows = Array.from(el.shadowRoot!.querySelectorAll("tbody tr"));
    expect(rows[0].getAttribute("aria-selected")).to.equal("false");

    (rows[0].querySelector('input[type="checkbox"]') as HTMLInputElement).click();
    await el.updateComplete;
    expect(rows[0].getAttribute("aria-selected")).to.equal("true");
  });

  it("omits aria-selected entirely when rows are not selectable", async () => {
    const el = await renderGrid();
    const row = el.shadowRoot!.querySelector("tbody tr")!;
    expect(row.hasAttribute("aria-selected")).to.be.false;
  });

  it("keeps exactly one cell in the tab order", async () => {
    const el = await renderGrid();
    const cells = Array.from(el.shadowRoot!.querySelectorAll("tbody td"));
    const tabbable = cells.filter((c) => c.getAttribute("tabindex") === "0");
    expect(tabbable, "roving tabindex exposes a single entry point").to.have.lengthOf(1);
  });

  describe("custom cells without Lit", () => {
    const row = {
      id: "1",
      name: '<img src=x onerror="window.__pwned=1">',
      url: "javascript:alert(1)",
    };

    it("accepts DOM nodes, text and opted-in HTML", async () => {
      const el = (await fixture(html`
        <loomi-data-grid
          .columns=${[
            {
              key: "id",
              cellRenderer: () =>
                Object.assign(document.createElement("em"), { textContent: "node" }),
            },
            { key: "name", cellRenderer: () => "<i>text</i>" },
            { key: "url", html: true, cellRenderer: () => "<strong>html</strong>" },
          ]}
          .data=${[row]}
        ></loomi-data-grid>
      `)) as HTMLElement & { updateComplete: Promise<boolean> };
      await el.updateComplete;
      const root = el.shadowRoot!;
      expect(root.querySelector("em")!.textContent).to.equal("node");
      expect(root.querySelector("i")).to.equal(null);
      expect(root.querySelector("strong")!.textContent).to.equal("html");
    });

    it("fills a template slot with values as plain text", async () => {
      const el = (await fixture(html`
        <loomi-data-grid .columns=${[{ key: "name" }]} .data=${[row]}>
          <template slot="cell-name"
            ><a class="cell-link" href="/p/{id}" onclick="go('{value}')">{value}</a
            ><a class="bad" href="{url}">x</a></template
          >
        </loomi-data-grid>
      `)) as HTMLElement & { updateComplete: Promise<boolean>; data: unknown[] };
      await el.updateComplete;
      const link = el.shadowRoot!.querySelector<HTMLAnchorElement>(".cell-link")!;
      expect(link.getAttribute("href")).to.equal("/p/1");
      expect(link.textContent).to.equal(row.name);
      expect(link.hasAttribute("onclick")).to.equal(false);
      expect(el.shadowRoot!.querySelector(".bad")!.hasAttribute("href")).to.equal(false);
      el.data = [{ ...row, name: "Ama" }];
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector(".cell-link")!.textContent).to.equal("Ama");
    });
  });
});
