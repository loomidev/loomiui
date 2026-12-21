import { html, fixture, expect, waitUntil } from "@open-wc/testing";
import "../dist/loomi-progress.js";
import type { LoomiProgressStep, LoomiProgressSteps } from "../dist/index.js";

const steps = html`
  <loomi-progress-step label="Submit details" description="14 Dec 2026"></loomi-progress-step>
  <loomi-progress-step label="Review" description="Within two days"></loomi-progress-step>
  <loomi-progress-step label="Verified" description="Ready to go"></loomi-progress-step>
`;
const group = (box: Element) => box.querySelector<LoomiProgressSteps>("loomi-progress-steps")!;
const layout = (el: LoomiProgressSteps) =>
  el.shadowRoot!.querySelector(".loomi-steps")!.classList.contains("vertical")
    ? "vertical"
    : "horizontal";
const stepBox = (el: LoomiProgressSteps, selector = ".loomi-step") =>
  getComputedStyle(
    el
      .querySelector<LoomiProgressStep>("loomi-progress-step")!
      .shadowRoot!.querySelector(selector)!,
  );

describe('loomi-progress-steps: orientation="auto"', () => {
  it("stacks in a narrow container and goes back when it widens", async () => {
    const box = await fixture<HTMLElement>(html`<div style="width: 310px">
      <loomi-progress-steps orientation="auto">${steps}</loomi-progress-steps>
    </div>`);
    const el = group(box);
    await waitUntil(() => layout(el) === "vertical", "should stack at 310px");
    const all = [...el.querySelectorAll<LoomiProgressStep>("loomi-progress-step")];
    expect(all.map((step) => step.orientation)).to.deep.equal(["vertical", "vertical", "vertical"]);
    for (const step of all) {
      const copy = step.shadowRoot!.querySelector(".loomi-step-copy")!.getBoundingClientRect();
      expect(copy.right).to.be.at.most(box.getBoundingClientRect().right + 1);
    }
    box.style.width = "760px";
    await waitUntil(() => layout(el) === "horizontal", "should unstack at 760px");
  });

  it("stacks when a step is added that no longer fits", async () => {
    const box = await fixture<HTMLElement>(html`<div style="width: 620px">
      <loomi-progress-steps orientation="auto">${steps}</loomi-progress-steps>
    </div>`);
    const el = group(box);
    await el.updateComplete;
    expect(layout(el)).to.equal("horizontal");
    const extra = document.createElement("loomi-progress-step");
    extra.label = "Done";
    el.append(extra);
    await waitUntil(() => layout(el) === "vertical", "should stack with four steps");
    expect(extra.orientation).to.equal("vertical");
  });

  it("shows interactive content under its step once stacked", async () => {
    const box = await fixture<HTMLElement>(html`<div style="width: 310px">
      <loomi-progress-steps orientation="auto">
        <loomi-progress-step label="One"><p>First</p></loomi-progress-step>
        <loomi-progress-step label="Two"><p>Second</p></loomi-progress-step>
      </loomi-progress-steps>
    </div>`);
    const el = group(box);
    await waitUntil(() => layout(el) === "vertical");
    expect(el.querySelector<LoomiProgressStep>("loomi-progress-step")!.panelLayout).to.equal(false);
  });

  it("leaves the default orientation alone", async () => {
    const box = await fixture<HTMLElement>(html`<div style="width: 310px">
      <loomi-progress-steps>${steps}</loomi-progress-steps>
    </div>`);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(layout(group(box))).to.equal("horizontal");
  });
});

describe("loomi-progress-steps: padding", () => {
  it('is smaller at size="small"', async () => {
    const regular = await fixture<LoomiProgressSteps>(
      html`<loomi-progress-steps>${steps}</loomi-progress-steps>`,
    );
    const small = await fixture<LoomiProgressSteps>(
      html`<loomi-progress-steps size="small">${steps}</loomi-progress-steps>`,
    );
    expect(stepBox(regular).padding).to.equal("16px 32px");
    expect(stepBox(small).padding).to.equal("10px 20px");
  });

  it("follows the custom properties, with and without a content panel", async () => {
    const plain = await fixture<LoomiProgressSteps>(
      html`<loomi-progress-steps size="small" style="--loomi-progress-step-padding: 4px 24px"
        >${steps}</loomi-progress-steps
      >`,
    );
    expect(stepBox(plain).padding).to.equal("4px 24px");
    const panels = await fixture<LoomiProgressSteps>(
      html`<loomi-progress-steps
        style="--loomi-progress-step-padding: 4px 24px; --loomi-progress-step-panel-padding: 8px 24px"
      >
        <loomi-progress-step label="One"><p>First</p></loomi-progress-step>
        <loomi-progress-step label="Two"><p>Second</p></loomi-progress-step>
      </loomi-progress-steps>`,
    );
    expect(stepBox(panels, ".loomi-step-head").padding).to.equal("4px 24px");
    expect(stepBox(panels, ".loomi-step-body").padding).to.equal("8px 24px");
  });
});

describe("loomi-progress-steps: steps with no content", () => {
  const space = (el: LoomiProgressSteps) => {
    const box = el.shadowRoot!.querySelector(".loomi-steps")!.getBoundingClientRect();
    const control = el
      .querySelector("loomi-progress-step")!
      .shadowRoot!.querySelector(".loomi-step-control")!
      .getBoundingClientRect();
    return { above: control.top - box.top, below: box.bottom - control.bottom };
  };

  it("centres the header, and makes room once content is added", async () => {
    const box = await fixture<HTMLElement>(html`<div style="width: 760px">
      <loomi-progress-steps>
        <loomi-progress-step label="One"></loomi-progress-step>
        <loomi-progress-step label="Two"></loomi-progress-step>
      </loomi-progress-steps>
    </div>`);
    const el = group(box);
    await el.updateComplete;
    const { above, below } = space(el);
    expect(below).to.be.closeTo(above, 1);

    const step = el.querySelector("loomi-progress-step")!;
    const body = step.shadowRoot!.querySelector(".loomi-step-body")!;
    step.append("Details");
    await waitUntil(() => getComputedStyle(body).marginTop === "8px", "should get its gap back");
  });
});
