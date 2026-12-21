import { expect } from "@open-wc/testing";
// @ts-expect-error -- served by the bundle-react plugin in web-test-runner.config.mjs
import { createElement as h, createRoot, flushSync } from "react";
import { Dropmenu } from "../dist/components/dropmenu.js";
import { DropmenuItem } from "../dist/components/dropmenu-item.js";
import { Modal } from "../dist/components/modal.js";
import { Password } from "../dist/components/password.js";

type Modal = HTMLElement & {
  open: boolean;
  showActionButtons: boolean;
  show(): void;
  updateComplete: Promise<unknown>;
};

describe("React wrappers", () => {
  let host: HTMLElement;
  let root: { render(node: unknown): void; unmount(): void };
  const render = (node: unknown) => flushSync(() => root.render(node));

  beforeEach(() => {
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
  });
  afterEach(() => {
    root.unmount();
    host.remove();
  });

  it("renders element, list and text children", () => {
    render(h(Modal, null, h("p", null, "One child")));
    expect(host.querySelector("loomi-modal > p")?.textContent).to.equal("One child");

    render(
      h(
        Dropmenu,
        null,
        h("span", { slot: "trigger" }, "Options"),
        h(DropmenuItem, null, "Edit"),
        h(DropmenuItem, null, "Delete"),
      ),
    );
    expect(host.querySelector("[slot=trigger]")?.textContent).to.equal("Options");
    expect(host.querySelectorAll("loomi-dropmenu-item").length).to.equal(2);
  });

  it("updates children", () => {
    render(h(Modal, null, h("p", null, "Before")));
    render(h(Modal, null, h("p", null, "After")));
    expect(host.querySelector("p")?.textContent).to.equal("After");
  });

  it("turns off options that are on by default, in either spelling", () => {
    render(h(Modal, { showActionButtons: false }));
    expect(host.querySelector<Modal>("loomi-modal")!.showActionButtons).to.equal(false);
    render(h(Modal, { showActionButtons: true }));
    expect(host.querySelector<Modal>("loomi-modal")!.showActionButtons).to.equal(true);
    render(h("div", null, h(Modal, { "show-action-buttons": false })));
    expect(host.querySelector<Modal>("loomi-modal")!.showActionButtons).to.equal(false);
    render(h(Password, { viewable: false }));
    expect(
      host.querySelector<HTMLElement & { viewable: boolean }>("loomi-password")!.viewable,
    ).to.equal(false);
  });

  it("doesn't undo the element's own changes when React renders again", async () => {
    render(h(Modal, { open: false, title: "One" }));
    const modal = host.querySelector<Modal>("loomi-modal")!;
    modal.show();
    await modal.updateComplete;
    render(h(Modal, { open: false, title: "Two" }));
    expect(modal.open).to.equal(true);
  });

  it("can be removed while its modal is open", async () => {
    render(h("section", null, h(Modal, null, h("p", null, "Hi"))));
    const modal = host.querySelector<Modal>("loomi-modal")!;
    modal.show();
    await modal.updateComplete;
    expect(() => render(h("p", null, "Next page"))).not.to.throw();
    expect(host.textContent).to.equal("Next page");
    expect(document.querySelector("loomi-modal")).to.equal(null);
  });

  it("can be the element that is removed while open", async () => {
    render(h("section", null, h("p", null, "Page"), h(Modal, null, h("p", null, "Hi"))));
    const modal = host.querySelector<Modal>("loomi-modal")!;
    modal.show();
    await modal.updateComplete;
    render(h("section", null, h("p", null, "Page")));
    expect(document.querySelector("loomi-modal")).to.equal(null);
    expect(host.textContent).to.equal("Page");
    expect(getComputedStyle(document.body).overflow).not.to.equal("hidden");
  });

  it("lets React add content before a modal that is open", async () => {
    const page = (list: boolean) =>
      h("section", null, list ? h("ul", { key: "list" }, "List") : null, h(Modal, { key: "m" }));
    render(page(false));
    const modal = host.querySelector<Modal>("loomi-modal")!;
    modal.show();
    await modal.updateComplete;
    expect(() => render(page(true))).not.to.throw();
    expect(host.querySelector("ul")?.textContent).to.equal("List");
    expect(modal.open).to.equal(true);
  });
});
