import { html, fixture, expect } from "@open-wc/testing";
import { sendKeys } from "@web/test-runner-commands";
import "../dist/index.js";
import type { LoomiTag, LoomiTags } from "../dist/index.js";

const chip = (t: LoomiTag) => t.shadowRoot!.querySelector(".loomi-tag") as HTMLElement;

describe("loomi-tags single choice", () => {
  it("keeps one tag chosen, submits one value and works as a radio group", async () => {
    const form = await fixture<HTMLFormElement>(html`<form>
      <loomi-tags name="category" single selected-value="plumbing">
        <loomi-tag value="plumbing" label="Plumbing"></loomi-tag>
        <loomi-tag value="electrical" label="Electrical"></loomi-tag>
        <loomi-tag value="ac" label="AC"></loomi-tag>
      </loomi-tags>
    </form>`);
    const group = form.querySelector("loomi-tags") as LoomiTags;
    const tags = [...group.querySelectorAll("loomi-tag")] as LoomiTag[];
    await group.updateComplete;
    await Promise.all(tags.map((t) => t.updateComplete));

    expect(group.formValue).to.equal("plumbing");
    expect(chip(tags[0]).getAttribute("role")).to.equal("radio");
    expect(chip(tags[0]).getAttribute("aria-checked")).to.equal("true");
    expect(chip(tags[0]).tabIndex).to.equal(0);
    expect(chip(tags[1]).tabIndex).to.equal(-1);

    chip(tags[1]).click();
    await group.updateComplete;
    expect(new FormData(form).getAll("category")).to.deep.equal(["electrical"]);
    chip(tags[1]).click();
    expect(group.values).to.deep.equal(["electrical"]);

    tags[1].focus();
    await sendKeys({ press: "ArrowRight" });
    await group.updateComplete;
    expect(group.formValue).to.equal("ac");
    await sendKeys({ press: "ArrowRight" });
    expect(group.formValue).to.equal("plumbing");
    await sendKeys({ press: " " });
    expect(group.formValue).to.equal("plumbing");
  });

  it("lets Space toggle tags in a multi-select group", async () => {
    const group = await fixture<LoomiTags>(html`<loomi-tags name="f">
      <loomi-tag value="a" label="A"></loomi-tag><loomi-tag value="b" label="B"></loomi-tag>
    </loomi-tags>`);
    const tags = [...group.querySelectorAll("loomi-tag")] as LoomiTag[];
    await Promise.all(tags.map((t) => t.updateComplete));
    expect(chip(tags[0]).getAttribute("role")).to.equal("checkbox");
    tags[1].focus();
    await sendKeys({ press: " " });
    expect(group.formValue).to.deep.equal(["b"]);
  });

  it("submits a value set from script at once", async () => {
    const form = await fixture<HTMLFormElement>(html`<form>
      <loomi-tags name="f"><loomi-tag value="a" label="A"></loomi-tag><loomi-tag value="b" label="B"></loomi-tag></loomi-tags>
    </form>`);
    const group = form.querySelector("loomi-tags") as LoomiTags;
    await group.updateComplete;
    group.values = ["a", "b"];
    expect(new FormData(form).getAll("f")).to.deep.equal(["a", "b"]);
    await group.updateComplete;
    expect((group.querySelector("loomi-tag") as LoomiTag).selected).to.equal(true);
  });
});

describe("loomi-tag links", () => {
  it("renders a link, with aria-current for the current page", async () => {
    const tag = await fixture<LoomiTag>(
      html`<loomi-tag href="/homes" current label="Homes"></loomi-tag>`,
    );
    const a = chip(tag) as HTMLAnchorElement;
    expect(a.tagName).to.equal("A");
    expect(a.getAttribute("href")).to.equal("/homes");
    expect(a.getAttribute("aria-current")).to.equal("page");
    expect(a.classList.contains("selected")).to.equal(true);
  });

  it("scrolls a scrollable row so the current tag is in view", async () => {
    const group = await fixture<LoomiTags>(html`<div style="width: 200px">
      <loomi-tags scrollable>
        ${Array.from({ length: 12 }, (_, i) => html`<loomi-tag href="#${i}" label="Section ${i}" ?current=${i === 10}></loomi-tag>`)}
      </loomi-tags>
    </div>`).then((d) => d.querySelector("loomi-tags") as LoomiTags);
    const tags = [...group.querySelectorAll("loomi-tag")] as LoomiTag[];
    await Promise.all(tags.map((t) => t.updateComplete));
    await new Promise((r) => setTimeout(r, 50));
    expect(group.scrollWidth).to.be.greaterThan(group.clientWidth);
    const current = tags[10].getBoundingClientRect();
    const row = group.getBoundingClientRect();
    expect(current.left).to.be.at.least(row.left - 1);
    expect(current.right).to.be.at.most(row.right + 1);
  });
});
