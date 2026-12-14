import { expect } from "@open-wc/testing";
import "../dist/index.js";

describe("server-rendered markup without hydration support", () => {
  it("replaces the server's copy instead of rendering a second one", async () => {
    const host = document.createElement("loomi-button");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<style></style><!--lit-part x--><button class="server">Save</button>';
    document.body.append(host);
    await (host as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
    expect(root.querySelectorAll("button").length).to.equal(1);
    expect(root.querySelector(".server")).to.equal(null);
    host.remove();
  });
});
