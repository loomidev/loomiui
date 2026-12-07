import { expect } from "@open-wc/testing";
import "../dist/loomi-notification.js";
import { showLoomiNotification, type LoomiNotification } from "../dist/index.js";

// No fixture: showLoomiNotification() creates its own host on document.body.
const host = () => document.body.querySelector("loomi-notification") as LoomiNotification;

describe("showLoomiNotification options form", () => {
  afterEach(() => document.querySelectorAll("loomi-notification").forEach((el) => el.remove()));

  it("accepts an options object", async () => {
    showLoomiNotification({ title: "Saved", message: "All good", type: "info", dismissIn: 0 });
    await host().updateComplete;
    const text = host().shadowRoot!.textContent!;
    expect(text).to.contain("Saved");
    expect(text).to.contain("All good");
  });

  it("still accepts positional arguments", async () => {
    showLoomiNotification("Positional", "Works", "success", 0);
    await host().updateComplete;
    expect(host().shadowRoot!.textContent).to.contain("Positional");
  });
});
