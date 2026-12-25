import { html, fixture, expect } from "@open-wc/testing";
import "../dist/loomi-resizable.js";
import "../../floating-panel/dist/loomi-floating-panel.js";
import { statePersistenceModule } from "../../data-grid/dist/modules/state-persistence.js";

/** Makes `localStorage` throw on access, as it does in a sandboxed iframe. */
function blockStorage(): () => void {
  const original = Object.getOwnPropertyDescriptor(window, "localStorage");
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    get() {
      throw new DOMException("blocked", "SecurityError");
    },
  });
  return () => {
    if (original) Object.defineProperty(window, "localStorage", original);
    else delete (window as { localStorage?: Storage }).localStorage;
  };
}

describe("blocked storage", () => {
  let restore: () => void;
  beforeEach(() => (restore = blockStorage()));
  afterEach(() => restore());

  it("checks that the stub throws", () => {
    expect(() => typeof localStorage).to.throw();
  });

  it("resizable loads and saves a layout without throwing", async () => {
    const group = (await fixture(html`
      <loomi-resizable-panel-group auto-save-id="blocked" style="height:200px;width:400px">
        <loomi-resizable-panel panel-id="a">A</loomi-resizable-panel>
        <loomi-resizable-handle></loomi-resizable-handle>
        <loomi-resizable-panel panel-id="b">B</loomi-resizable-panel>
      </loomi-resizable-panel-group>
    `)) as HTMLElement & { saveLayout: () => void; updateComplete: Promise<unknown> };
    await group.updateComplete;
    expect(() => group.saveLayout()).not.to.throw();
  });

  it("floating panel opens with auto-save-id", async () => {
    const panel = (await fixture(
      html`<loomi-floating-panel auto-save-id="blocked" open>Body</loomi-floating-panel>`,
    )) as HTMLElement & { updateComplete: Promise<unknown> };
    await panel.updateComplete;
    expect(panel.isConnected).to.be.true;
  });

  it("data-grid state persistence is created without throwing", () => {
    expect(() => statePersistenceModule({ key: "blocked" })).not.to.throw();
  });
});
