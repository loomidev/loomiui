import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const run = (...args) =>
  spawnSync(
    process.execPath,
    [fileURLToPath(new URL("../bin/loomi.mjs", import.meta.url)), ...args],
    {
      encoding: "utf8",
    },
  );

test("prints every shade, with the brand color as 600", () => {
  const { status, stdout, stderr } = run("theme", "--primary", "#0E7C66", "--selector=.brand");
  assert.equal(status, 0);
  assert.equal(stderr, "");
  assert.match(stdout, /^\.brand \{/);
  assert.equal(stdout.match(/--loomi-primary-\d+: #[0-9a-f]{6};/g).length, 11);
  assert.match(stdout, /--loomi-primary-600: #0e7c66;/);
});

test("warns about unreadable white text and rejects bad input", () => {
  assert.match(run("theme", "--primary", "#fc0").stderr, /contrast of 1\.5:1/);
  for (const args of [["theme"], ["theme", "--primary"], ["theme", "--teal", "#000"], ["nope"]]) {
    const { status, stdout } = run(...args);
    assert.equal(status, 1);
    assert.equal(stdout, "");
  }
});

test("ramps.css covers the same shades", () => {
  const css = readFileSync(new URL("../src/ramps.css", import.meta.url), "utf8");
  assert.equal(css.match(/--loomi-primary-\d+:/g).length, 11);
});
