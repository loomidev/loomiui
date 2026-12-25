import { html, fixture, expect } from "@open-wc/testing";
import "../dist/index.js";

describe("loomi-video moved in the DOM", () => {
  it("keeps its src and media listeners", async () => {
    const wrap = await fixture(
      html`<div><div id="a"><loomi-video src="clip.mp4"></loomi-video></div><div id="b"></div></div>`,
    );
    const el = wrap.querySelector("loomi-video") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    wrap.querySelector("#b")!.appendChild(el);
    await el.updateComplete;
    const video = el.shadowRoot!.querySelector("video")!;
    expect(video.getAttribute("src")).to.equal("clip.mp4");
    let heard = false;
    el.addEventListener("play", (e) => {
      if (e.target === el) heard = true;
    });
    video.dispatchEvent(new Event("play"));
    expect(heard).to.be.true;
  });
});
