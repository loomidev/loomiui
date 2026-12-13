import assert from "node:assert/strict";
import { test } from "node:test";
import "@loomidev/button";
import { renderLoomiInHtml } from "../dist/index.js";
import { loomiMiddleware } from "../dist/astro.js";
import { loomiSsr } from "../dist/vite.js";

const page = (body) =>
  `<!doctype html><html><head><title>T</title></head><body>${body}</body></html>`;

test("renders each element in place and leaves the rest alone", () => {
  const out = renderLoomiInHtml(
    page(`<p class='a'>Hi &amp; bye</p><loomi-button>Save</loomi-button><br>`),
  );
  assert.match(out, /<p class='a'>Hi &amp; bye<\/p><loomi-button[^>]*><template shadowroot/);
  assert.match(out, /Save<\/loomi-button><br><\/body>/);
});

test("returns a page without components unchanged", () => {
  const source = page("<p>loomi</p>");
  assert.equal(renderLoomiInHtml(source), source);
});

test("declares the palette once, in the head", () => {
  const out = renderLoomiInHtml(
    page("<loomi-button>A</loomi-button><loomi-button>B</loomi-button>"),
  );
  assert.equal(out.match(/--_loomi-red|--_loomi-error-600-default\s*:/g)?.length, 1);
  assert.match(out, /--_loomi-error-600-default:[^}]*\}<\/style><\/head>/);
  // Tokens derived from others stay with each element.
  assert.equal(out.match(/--_loomi-surface-border-default\s*:/g).length >= 2, true);
});

test("keeps elements self-contained when asked", () => {
  const out = renderLoomiInHtml(page("<loomi-button>A</loomi-button>"), { shareTokens: false });
  assert.doesNotMatch(out, /data-loomi-tokens/);
  assert.match(out, /:host[\s\S]*--_loomi-error-600-default\s*:/);
});

test("moves styles to files, one per component", () => {
  const files = new Map();
  const out = renderLoomiInHtml(
    page("<loomi-button>A</loomi-button><loomi-button>B</loomi-button>"),
    {
      stylesheet: (css, name) => {
        files.set(name, css);
        return `/loomi/${name}.css`;
      },
    },
  );
  assert.equal(files.size, 1);
  const [name] = files.keys();
  assert.equal(out.split(`<link rel="stylesheet" href="/loomi/${name}.css">`).length - 1, 2);
});

test("skips unknown and unclosed tags, and says so", () => {
  const skipped = [];
  const source = page(
    "<loomi-nope>x</loomi-nope><template><loomi-button>In</loomi-button></template>",
  );
  const out = renderLoomiInHtml(source, { onSkip: (tag) => skipped.push(tag) });
  assert.deepEqual(skipped, ["loomi-nope"]);
  assert.match(out, /<loomi-nope>x<\/loomi-nope>/);
  assert.match(out, /<template><loomi-button[^>]*><template shadowroot/);
});

test("is safe to run twice", () => {
  const once = renderLoomiInHtml(page("<loomi-button>A</loomi-button>"));
  assert.equal(renderLoomiInHtml(once), once);
});

test("middleware renders HTML responses only", async () => {
  const run = loomiMiddleware();
  const htmlResponse = await run({}, async () => {
    const source = page("<loomi-button>A</loomi-button>");
    return new Response(source, {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "content-length": "9" },
    });
  });
  assert.equal(htmlResponse.status, 404);
  assert.equal(htmlResponse.headers.get("content-length"), null);
  assert.match(await htmlResponse.text(), /shadowrootmode/);

  const json = new Response("{}", { headers: { "content-type": "application/json" } });
  assert.equal(await run({}, async () => json), json);
});

test("vite plugin renders the entry HTML", () => {
  const { handler } = loomiSsr().transformIndexHtml;
  assert.match(handler(page("<loomi-button>A</loomi-button>")), /shadowrootmode/);
});
