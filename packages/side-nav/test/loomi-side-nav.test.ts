import { html, fixture, expect, nextFrame, oneEvent } from "@open-wc/testing";
import { setViewport } from "@web/test-runner-commands";
import "../dist/index.js";
import type { LoomiSideNav } from "../dist/index.js";

describe("loomi-side-nav", () => {
  it("is not collapsible by default", async () => {
    const el = await fixture(html`<loomi-side-nav></loomi-side-nav>`);
    expect(el.shadowRoot).to.exist;
    expect(el.shadowRoot!.querySelector(".toggle")).not.to.exist;
  });

  it("collapses to icons when its toggle is clicked", async () => {
    const el = (await fixture(html`
      <loomi-side-nav collapsible>
        <loomi-side-nav-item icon="home" label="Home"></loomi-side-nav-item>
      </loomi-side-nav>
    `)) as HTMLElement & { state: string; updateComplete: Promise<boolean> };

    (el.shadowRoot!.querySelector(".toggle") as HTMLButtonElement).click();
    await el.updateComplete;

    expect(el.state).to.equal("icons");
    const item = el.querySelector("loomi-side-nav-item") as HTMLElement & { compact: boolean };
    expect(item.compact).to.equal(true);
    expect(item.shadowRoot!.querySelector("button")!.getAttribute("aria-label")).to.equal("Home");
  });

  it("applies named icon sizes and optional dividers", async () => {
    const el = (await fixture(html`
      <loomi-side-nav icon-size="big" divided>
        <loomi-side-nav-item icon="home" label="Home"></loomi-side-nav-item>
        <loomi-side-nav-item icon="cog-6-tooth" label="Settings"></loomi-side-nav-item>
      </loomi-side-nav>
    `)) as HTMLElement;

    const item = el.querySelector("loomi-side-nav-item") as HTMLElement;
    expect(item.style.getPropertyValue("--loomi-side-nav-item-icon-size")).to.equal("1.6rem");
    expect(el.hasAttribute("divided")).to.equal(true);
  });

  it("marks the active item so it can be styled and announced", async () => {
    const el = await fixture(html`
      <loomi-side-nav label="Main">
        <loomi-side-nav-item label="Home" active></loomi-side-nav-item>
        <loomi-side-nav-item label="Reports"></loomi-side-nav-item>
      </loomi-side-nav>
    `);
    await nextFrame();
    const [home, reports] = Array.from(el.querySelectorAll("loomi-side-nav-item"));
    expect(home.hasAttribute("active")).to.be.true;
    expect(reports.hasAttribute("active")).to.be.false;
  });

  it("renders an item with an href as a real link", async () => {
    const el = await fixture(html`
      <loomi-side-nav label="Main">
        <loomi-side-nav-item label="Reports" href="/reports"></loomi-side-nav-item>
      </loomi-side-nav>
    `);
    await nextFrame();
    const item = el.querySelector("loomi-side-nav-item")!;
    const anchor = item.shadowRoot!.querySelector("a");
    expect(anchor, "an href renders an anchor").to.exist;
    expect(anchor!.getAttribute("href")).to.equal("/reports");
  });

  it("takes a brand header, a footer, groups and badges", async () => {
    const el = await fixture<LoomiSideNav>(html`
      <loomi-side-nav label="Main" label-visible="false" collapsible>
        <strong slot="header">Acme</strong>
        <loomi-side-nav-group label="Work">
          <loomi-side-nav-item label="Orders" icon="home" badge="12"></loomi-side-nav-item>
        </loomi-side-nav-group>
        <span slot="footer">Credits</span>
      </loomi-side-nav>
    `);
    await nextFrame();
    expect(el.shadowRoot!.querySelector(".title")).to.equal(null);
    expect(el.shadowRoot!.querySelector("nav")!.getAttribute("aria-label")).to.equal("Main");
    expect(el.querySelector<HTMLElement>('[slot="header"]')!.offsetHeight).to.be.greaterThan(0);
    expect(el.querySelector<HTMLElement>('[slot="footer"]')!.offsetHeight).to.be.greaterThan(0);
    const group = el.querySelector("loomi-side-nav-group")!;
    expect(group.shadowRoot!.querySelector('[role="group"]')!.getAttribute("aria-label")).to.equal(
      "Work",
    );
    await expect(el).to.be.accessible();

    const item = el.querySelector("loomi-side-nav-item")!;
    expect(item.shadowRoot!.querySelector(".badge")!.textContent).to.equal("12");
    el.showIcons();
    await el.updateComplete;
    await item.updateComplete;
    expect(group.compact).to.equal(true);
    expect(item.shadowRoot!.querySelector("button")!.getAttribute("aria-label")).to.equal(
      "Orders, 12",
    );
  });

  it("passes its state to items added to a group later", async () => {
    const el = await fixture<LoomiSideNav>(html`
      <loomi-side-nav state="icons"><loomi-side-nav-group label="A"></loomi-side-nav-group></loomi-side-nav>
    `);
    const item = document.createElement("loomi-side-nav-item");
    item.label = "Late";
    el.querySelector("loomi-side-nav-group")!.append(item);
    await nextFrame();
    expect(item.compact).to.equal(true);
  });

  describe("row height and spacing", () => {
    const layout = async (style: string, divided = false) => {
      const el = await fixture<LoomiSideNav>(html`
        <loomi-side-nav style=${style} ?divided=${divided}>
          <loomi-side-nav-item label="One"></loomi-side-nav-item>
          <loomi-side-nav-item label="Two"></loomi-side-nav-item>
          <loomi-side-nav-group label="Group">
            <loomi-side-nav-item label="Three"></loomi-side-nav-item>
            <loomi-side-nav-item label="Four"></loomi-side-nav-item>
          </loomi-side-nav-group>
        </loomi-side-nav>
      `);
      await nextFrame();
      const rows = [...el.querySelectorAll("loomi-side-nav-item")].map((item) =>
        item.shadowRoot!.querySelector(".item")!.getBoundingClientRect(),
      );
      return {
        heights: rows.map((row) => Math.round(row.height)),
        gap: Math.round(rows[1].top - rows[0].bottom),
        groupGap: Math.round(rows[3].top - rows[2].bottom),
      };
    };

    it("keeps 40px rows 4px apart by default", async () => {
      expect(await layout("")).to.deep.equal({ heights: [40, 40, 40, 40], gap: 4, groupGap: 4 });
    });

    it("takes both from custom properties, inside groups too", async () => {
      expect(
        await layout("--loomi-side-nav-item-height: 32px; --loomi-side-nav-gap: 2px"),
      ).to.deep.equal({ heights: [32, 32, 32, 32], gap: 2, groupGap: 2 });
    });

    it("applies the gap on both sides of the line when divided", async () => {
      expect((await layout("", true)).gap).to.equal(9);
      expect((await layout("--loomi-side-nav-gap: 2px", true)).gap).to.equal(5);
    });
  });

  it('becomes a menu button and drawer on small screens with mobile="drawer"', async () => {
    await setViewport({ width: 400, height: 700 });
    try {
      const el = await fixture<LoomiSideNav>(html`
        <loomi-side-nav mobile="drawer" state="icons">
          <loomi-side-nav-item label="Home" href="#home"></loomi-side-nav-item>
        </loomi-side-nav>
      `);
      await new Promise((resolve) => setTimeout(resolve, 60));
      const item = el.querySelector("loomi-side-nav-item")!;
      expect(item.getClientRects().length).to.equal(0);
      const opened = oneEvent(el, "loomi-open");
      el.shadowRoot!.querySelector<HTMLElement>(".open-button")!.click();
      await opened;
      expect(item.offsetWidth).to.be.greaterThan(100);
      expect(item.compact, "the drawer always shows labels").to.equal(false);
      expect(item.parentElement === el).to.equal(true);
      await expect(el).to.be.accessible();
      const closed = oneEvent(el, "loomi-close");
      item.shadowRoot!.querySelector("a")!.click();
      await closed;
      await new Promise((resolve) => setTimeout(resolve, 400));
      expect(el.shadowRoot!.querySelector("dialog")).to.equal(null);
    } finally {
      await setViewport({ width: 1024, height: 768 });
    }
  });
});
