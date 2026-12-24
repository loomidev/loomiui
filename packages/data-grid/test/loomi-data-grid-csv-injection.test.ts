import { expect } from "@open-wc/testing";
import { rowsToCsv } from "../dist/index.js";

describe("data-grid CSV export", () => {
  it("neutralises cells that a spreadsheet would run as formulas", () => {
    const csv = rowsToCsv(
      [
        { a: '=HYPERLINK("x")' },
        { a: "+1+cmd" },
        { a: "@SUM(A1)" },
        { a: "-5" },
        { a: "3.2" },
        { a: "plain" },
      ],
      [{ key: "a", label: "A" }],
    );
    const lines = csv.split("\n").slice(1);
    expect(lines).to.deep.equal([
      '"\'=HYPERLINK(""x"")"',
      "'+1+cmd",
      "'@SUM(A1)",
      "-5",
      "3.2",
      "plain",
    ]);
  });
});
