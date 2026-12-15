import { expect } from "@open-wc/testing";
import { loomiIconSvg } from "../dist/svg.js";
import * as manual from "../dist/manual.js";

describe("icons as strings", () => {
  it("returns a complete svg, with attributes added safely", () => {
    const markup = loomiIconSvg("map-pin", "outline", { class: 'a" onload="x', width: 20 })!;
    const holder = document.createElement("div");
    holder.innerHTML = markup;
    const svg = holder.querySelector("svg")!;
    expect(svg.querySelector("path")).to.exist;
    expect(svg.getAttribute("width")).to.equal("20");
    expect(svg.hasAttribute("onload")).to.equal(false);
    expect(svg.getAttribute("aria-hidden")).to.equal("true");
  });

  it("accepts Heroicons spellings and rejects unknown names", () => {
    expect(loomiIconSvg("squares-2x2")).to.equal(loomiIconSvg("squares-2-x-2"));
    expect(loomiIconSvg("not-an-icon")).to.equal(undefined);
    expect(loomiIconSvg("constructor")).to.equal(undefined);
  });
});

describe("manual icons entry", () => {
  it("knows only what was provided", () => {
    expect(manual.hasLoomiIcon("bell")).to.equal(false);
    manual.provideLoomiIcons({ bell: loomiIconSvg("bell") as never });
    expect(manual.hasLoomiIcon("bell")).to.equal(true);
  });

  it("logs a missing name once", () => {
    const original = console.warn;
    const logged: string[] = [];
    console.warn = (message: string) => logged.push(message);
    try {
      manual.hasLoomiIcon("not-provided");
      manual.hasLoomiIcon("not-provided", "solid");
      manual.hasLoomiIcon("");
      manual.hasLoomiIcon("bell");
    } finally {
      console.warn = original;
    }
    expect(logged).to.have.lengthOf(1);
    expect(logged[0]).to.contain('"not-provided"');
  });
});
