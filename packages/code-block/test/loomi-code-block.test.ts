import { aTimeout, expect, fixture, html, oneEvent, waitUntil } from "@open-wc/testing";
import { defineLoomiTranslations } from "../../core/dist/index.js";
import "../dist/loomi-code-block.js";
import type { LoomiCodeBlock, LoomiCodeToken } from "../dist/index.js";

const root = (el: LoomiCodeBlock) => el.shadowRoot!;
const pre = (el: LoomiCodeBlock) => root(el).querySelector("pre")!;
const lines = (el: LoomiCodeBlock) => [
  ...root(el).querySelectorAll<HTMLElement>(".loomi-code-line"),
];
const texts = (el: LoomiCodeBlock) => lines(el).map((line) => line.textContent!.replace(/\n$/, ""));
const tokens = (el: LoomiCodeBlock, type: string) =>
  [...root(el).querySelectorAll(`.tok.${type}`)].map((token) => token.textContent);
const numbered = (count: number) =>
  Array.from({ length: count }, (_, index) => `line ${index + 1}`).join("\n");

async function block(code: string, props: Partial<LoomiCodeBlock> = {}) {
  const el = await fixture<LoomiCodeBlock>(html`<loomi-code-block></loomi-code-block>`);
  Object.assign(el, { code, ...props });
  await el.updateComplete;
  return el;
}

describe("loomi-code-block", () => {
  describe("content", () => {
    it("shows the code property as text, never as HTML", async () => {
      const el = await block('<img src="x" onerror="window.hacked = true">\nsecond');
      expect(texts(el)).to.deep.equal(['<img src="x" onerror="window.hacked = true">', "second"]);
      expect(root(el).querySelector("img")).to.equal(null);
    });

    it("reads slotted text, without the indentation it has from the page", async () => {
      const el = await fixture<LoomiCodeBlock>(html`
        <loomi-code-block>
          if (a &lt; b) {
            run();

          }
        </loomi-code-block>
      `);
      await el.updateComplete;
      expect(texts(el)).to.deep.equal(["if (a < b) {", "  run();", "", "}"]);
    });

    it("reads unescaped code from a text/plain script", async () => {
      const el = document.createElement("loomi-code-block");
      el.innerHTML = '<script type="text/plain">\n  <b>bold</b>\n</script>';
      document.body.append(el);
      await el.updateComplete;
      await el.updateComplete;
      expect(texts(el)).to.deep.equal(["<b>bold</b>"]);
      el.remove();
    });

    it("follows changes to the slotted text", async () => {
      const el = await fixture<LoomiCodeBlock>(html`<loomi-code-block>one</loomi-code-block>`);
      const text = [...el.childNodes].find((node) => node.nodeType === Node.TEXT_NODE) as Text;
      text.data = "two";
      await waitUntil(() => texts(el)[0] === "two");

      const parent = el.parentElement!;
      el.remove();
      text.data = "three";
      parent.append(el);
      await waitUntil(() => texts(el)[0] === "three");
    });

    it("prefers the code property, and copes with null", async () => {
      const el = await fixture<LoomiCodeBlock>(
        html`<loomi-code-block code="from attribute">from slot</loomi-code-block>`,
      );
      expect(texts(el)).to.deep.equal(["from attribute"]);
      el.code = null as unknown as string;
      await el.updateComplete;
      expect(texts(el)).to.deep.equal(["from slot"]);
    });

    it("keeps indentation in the code property and drops one trailing newline", async () => {
      const el = await block("  a\r\n    b\r\n");
      expect(texts(el)).to.deep.equal(["  a", "    b"]);
    });
  });

  describe("highlighting", () => {
    it("colors the language it is told to, and nothing without one", async () => {
      const el = await block('const a = "b"; // c', { language: "js" });
      expect(tokens(el, "keyword")).to.deep.equal(["const"]);
      expect(tokens(el, "string")).to.deep.equal(['"b"']);
      expect(tokens(el, "comment")).to.deep.equal(["// c"]);

      el.language = "";
      await el.updateComplete;
      expect(root(el).querySelector(".tok")).to.equal(null);
      expect(texts(el)).to.deep.equal(['const a = "b"; // c']);
    });

    const samples: [language: string, code: string, type: string, expected: string[]][] = [
      ["javascript", "x = a / b / c; y = /d/g", "regex", ["/d/g"]],
      ["js", "`a ${f(`b`)} c`", "string", ["`a ", "`b`", " c`"]],
      ["ts", "type Id = string", "builtin", ["string"]],
      ["html", "<a href='#'>x</a>", "tag", ["a", "a"]],
      ["html", "<script>let a</script>", "keyword", ["let"]],
      ["css", "a:hover { color: red }", "property", ["color"]],
      ["json", '{ "a": "b" }', "property", ['"a"']],
      ["php", "echo $name;", "variable", ["$name"]],
      ["php", "<b><?= $name ?></b>", "tag", ["b", "b"]],
      ["bash", "npm install lit # x#y", "comment", ["# x#y"]],
      ["sql", "select id from users", "keyword", ["select", "from"]],
      ["py", "def run(self): pass", "function", ["run"]],
      ["yml", "url: http://a.b:80", "property", ["url"]],
    ];
    for (const [language, code, type, expected] of samples) {
      it(`finds ${type} tokens in ${language}: ${code}`, async () => {
        const el = await block(code, { language });
        expect(tokens(el, type)).to.deep.equal(expected);
        expect(texts(el)).to.deep.equal([code]);
      });
    }

    /** Every colored token as `type:text`, leaving out punctuation and operators. */
    const colored = (el: LoomiCodeBlock) =>
      [...root(el).querySelectorAll(".tok:not(.punctuation, .operator)")].map(
        (token) => `${token.className.replace("tok ", "")}:${token.textContent}`,
      );

    describe("Astro", () => {
      const cases: [name: string, code: string, expected: string[]][] = [
        [
          "reads the frontmatter as TypeScript and the rest as HTML",
          '---\nimport "@loomidev/button";\nconst n: number = 1;\n---\n\n<loomi-button icon="check">Save if new</loomi-button>',
          [
            "keyword:import",
            'string:"@loomidev/button"',
            "keyword:const",
            "builtin:number",
            "number:1",
            "tag:loomi-button",
            "attr-name:icon",
            'attr-value:"check"',
            "tag:loomi-button",
          ],
        ],
        [
          "needs no frontmatter, and doesn't take a later --- for it",
          "<p>Don't</p>\n---\nconst a\n---\n<img src={logo}> for {list.map((i) => <b>if {i}</b>)}",
          ["tag:p", "tag:p", "tag:img", "attr-name:src", "function:map", "tag:b", "tag:b"],
        ],
        [
          "ends an empty frontmatter at its own fence",
          "---\n---\n<p>const</p>\n---",
          ["tag:p", "tag:p"],
        ],
        [
          "highlights comments, scripts and styles",
          "<!doctype html>\n<!-- {a} -->\n<style>a { color: red }</style>\n<script>let a = '<b>';</script>\nfor",
          [
            "comment:<!doctype html>",
            "comment:<!-- {a} -->",
            "tag:style",
            "tag:a",
            "property:color",
            "tag:style",
            "tag:script",
            "keyword:let",
            "string:'<b>'",
            "tag:script",
          ],
        ],
      ];
      for (const [name, code, expected] of cases) {
        it(name, async () => {
          const el = await block(code, { language: "astro" });
          expect(colored(el)).to.deep.equal(expected);
          expect(texts(el).join("\n")).to.equal(code);
          expect(root(el).querySelector(".loomi-code-language")!.textContent).to.equal("Astro");
        });
      }
    });

    describe("diff", () => {
      const lineTypes = (el: LoomiCodeBlock) =>
        lines(el).map((line) => line.querySelector(".tok")?.className.replace("tok ", "") ?? "");

      it("tells headers, hunks and changes apart", async () => {
        const code = [
          "diff --git a/q.sql b/q.sql",
          "index 1f2e..3d4c 100644",
          "--- a/q.sql",
          "+++ b/q.sql",
          "@@ -1,3 +1,3 @@ select",
          " select 1;",
          "--- old comment",
          "+++ new comment",
          " select 2;",
          "--- a/b.txt",
          "+++ b/b.txt",
          "@@ -1 +1 @@",
          "-a",
          "+b",
          "\\ No newline at end of file",
        ].join("\n");
        for (const language of ["diff", "patch"]) {
          const el = await block(code, { language });
          expect(lineTypes(el)).to.deep.equal([
            "comment",
            "comment",
            "comment",
            "comment",
            "keyword",
            "",
            "deleted",
            "inserted",
            "",
            "comment",
            "comment",
            "keyword",
            "deleted",
            "inserted",
            "comment",
          ]);
          expect(texts(el).join("\n")).to.equal(code);
        }
      });

      it("works without headers, and gives changed lines a background", async () => {
        const el = await block("-old\n+new\n same", { language: "diff" });
        expect(lineTypes(el)).to.deep.equal(["deleted", "inserted", ""]);
        const colors = lines(el).map((line) => getComputedStyle(line).backgroundColor);
        expect(new Set(colors).size).to.equal(3);
      });

      for (const mode of ["light", "dark"]) {
        it(`is readable in ${mode} mode`, async () => {
          document.documentElement.classList.toggle("dark", mode === "dark");
          try {
            const el = await block("--- a\n+++ b\n@@ -1 +1 @@\n-old\n+new", { language: "diff" });
            await expect(el).to.be.accessible();
          } finally {
            document.documentElement.classList.remove("dark");
          }
        });
      }
    });

    describe("JSX", () => {
      const cases: [name: string, language: string, code: string, expected: string[]][] = [
        [
          "leaves text alone and colors attributes",
          "tsx",
          '<Button color="primary" onClick={save}>\n  Save changes\n</Button>',
          [
            "tag:Button",
            "attr-name:color",
            'attr-value:"primary"',
            "attr-name:onClick",
            "tag:Button",
          ],
        ],
        [
          "doesn't find keywords, classes or numbers in text",
          "jsx",
          "<Button>\n  Return to New York if 3 items\n</Button>",
          ["tag:Button", "tag:Button"],
        ],
        [
          "doesn't start a string at an apostrophe, and carries on after the element",
          "jsx",
          "<p>Don't stop</p>\nconst a = 1;",
          ["tag:p", "tag:p", "keyword:const", "number:1"],
        ],
        [
          "highlights expressions, and elements inside them",
          "jsx",
          "return <ul {...rest}>All {items.map((i) => <li key={i.id}>If {`n ${1}`}</li>)} for</ul>;",
          [
            "keyword:return",
            "tag:ul",
            "function:map",
            "tag:li",
            "attr-name:key",
            "property:id",
            "string:`n ",
            "number:1",
            "string:`",
            "tag:li",
            "tag:ul",
          ],
        ],
        [
          "handles fragments, void elements and components with dots",
          "jsx",
          "const a = <><br />It's<Menu.Item open>if</Menu.Item></>;",
          ["keyword:const", "tag:br", "tag:Menu.Item", "attr-name:open", "tag:Menu.Item"],
        ],
        [
          "goes back to code after a tag that is never closed",
          "jsx",
          "const a = <Page>;\nconst b = 1;",
          ["keyword:const", "tag:Page", "keyword:const", "number:1"],
        ],
      ];
      for (const [name, language, code, expected] of cases) {
        it(name, async () => {
          const el = await block(code, { language });
          expect(colored(el)).to.deep.equal(expected);
          expect(texts(el).join("\n")).to.equal(code);
        });
      }

      it("isn't confused by generics and comparisons", async () => {
        const code = [
          "const list: Array<string> = new Map<string, Item>();",
          "if (a < b && c > d || a <b) run<Item>(x);",
          "const same = <T,>(value: T) => value;",
          "const pick = <T extends object>(value: T): T => value;",
        ].join("\n");
        for (const language of ["ts", "tsx"]) {
          const el = await block(code, { language });
          expect(tokens(el, "tag")).to.deep.equal([]);
          expect(tokens(el, "keyword").length).to.equal(6);
          expect(texts(el).join("\n")).to.equal(code);
        }
      });
    });

    it("splits a token that spans lines", async () => {
      const el = await block("/* a\n b */", { language: "css" });
      expect(tokens(el, "comment")).to.deep.equal(["/* a", " b */"]);
    });

    it("treats unknown language names, even inherited ones, as plain text", async () => {
      const el = await block("a", { language: "constructor" });
      expect(texts(el)).to.deep.equal(["a"]);
      expect(root(el).querySelector(".loomi-code-language")!.textContent).to.equal("constructor");
    });
  });

  describe("highlighter", () => {
    it("uses the tokens it returns", async () => {
      const el = await block("a b", {
        language: "elixir",
        highlighter: (code, language) => [
          { text: code.slice(0, 1), type: "keyword" },
          { text: ` ${language}`, color: "rgb(1, 2, 3)" },
        ],
      });
      expect(tokens(el, "keyword")).to.deep.equal(["a"]);
      const colored = root(el).querySelectorAll<HTMLElement>(".tok")[1];
      expect(colored.textContent).to.equal(" elixir");
      expect(getComputedStyle(colored).color).to.equal("rgb(1, 2, 3)");
    });

    it("shows the built-in highlighting until a promise resolves", async () => {
      let finish!: (value: LoomiCodeToken[]) => void;
      const el = await block("let a", {
        language: "js",
        highlighter: () => new Promise((resolve) => (finish = resolve)),
      });
      expect(tokens(el, "keyword")).to.deep.equal(["let"]);
      finish([{ text: "let a", type: "string" }]);
      await waitUntil(() => tokens(el, "string").length === 1);
    });

    it("ignores a result for code that has since changed", async () => {
      const pending: ((value: LoomiCodeToken[]) => void)[] = [];
      const el = await block("old", {
        highlighter: () => new Promise((resolve) => pending.push(resolve)),
      });
      el.code = "new";
      await el.updateComplete;
      pending[1]([{ text: "new", type: "string" }]);
      pending[0]([{ text: "old", type: "string" }]);
      await aTimeout(0);
      await el.updateComplete;
      expect(tokens(el, "string")).to.deep.equal(["new"]);
    });

    it("falls back to the built-in highlighting when it returns nothing or fails", async () => {
      const original = console.error;
      let errors = 0;
      console.error = () => errors++;
      try {
        const el = await block("let a", { language: "js", highlighter: () => undefined });
        expect(tokens(el, "keyword")).to.deep.equal(["let"]);
        el.highlighter = () => {
          throw new Error("no");
        };
        await el.updateComplete;
        expect(tokens(el, "keyword")).to.deep.equal(["let"]);
        el.highlighter = () => Promise.reject(new Error("no"));
        await el.updateComplete;
        await aTimeout(0);
        expect(tokens(el, "keyword")).to.deep.equal(["let"]);
        expect(errors).to.equal(2);
      } finally {
        console.error = original;
      }
    });
  });

  describe("lines", () => {
    it("marks the lines in highlight-lines and ignores the rest of the list", async () => {
      const el = await block(numbered(8), { highlightLines: "2, 4-6,x,0,99,8-7,1-999999999999" });
      expect(lines(el).every((line) => line.classList.contains("is-highlighted"))).to.equal(true);

      el.highlightLines = "2, 4-6,x,0,99,8-7";
      await el.updateComplete;
      const marked = lines(el).filter((line) => line.classList.contains("is-highlighted"));
      expect(marked.map((line) => line.dataset.line)).to.deep.equal(["2", "4", "5", "6", "7", "8"]);
    });

    it("numbers lines without putting the numbers in the text", async () => {
      const el = await block(numbered(12));
      const width = () => parseFloat(getComputedStyle(lines(el)[0]).paddingInlineStart);
      const before = width();
      el.lineNumbers = true;
      await el.updateComplete;
      expect(width()).to.be.greaterThan(before);
      expect(getComputedStyle(lines(el)[11], "::before").content).to.contain("12");
      expect(texts(el)[11]).to.equal("line 12");
    });

    describe("highlight background", () => {
      type Rgb = number[];
      const canvas = document.createElement("canvas").getContext("2d", {
        willReadFrequently: true,
      })!;
      /** The color that comes out of painting `colors` over each other. */
      const paint = (...colors: string[]): Rgb => {
        canvas.clearRect(0, 0, 1, 1);
        for (const color of colors) {
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
        }
        return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const luminance = (rgb: Rgb): number => {
        const [red, green, blue] = rgb.map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      };
      const contrast = (a: Rgb, b: Rgb): number => {
        const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
        return (high + 0.05) / (low + 0.05);
      };
      const distance = (a: Rgb, b: Rgb): number =>
        Math.hypot(...a.map((value, index) => value - b[index]));
      const types =
        "comment keyword string number function class-name tag property punctuation".split(" ");

      for (const mode of ["light", "dark"]) {
        it(`stands out and stays readable in a ${mode} section`, async function () {
          const section = await fixture<HTMLElement>(html`<section class=${mode}></section>`);
          const el = document.createElement("loomi-code-block");
          Object.assign(el, {
            code: "a\nb",
            lineNumbers: true,
            highlightLines: "2",
            highlighter: () => [{ text: "a\n" }, ...types.map((type) => ({ text: type, type }))],
          });
          section.append(el);
          await el.updateComplete;

          const base = getComputedStyle(el).backgroundColor;
          // Without page-level dark tokens, only Chromium has a dark mode to test.
          if (mode === "dark" && luminance(paint(base)) > 0.5) this.skip();
          const [plain, marked] = lines(el);
          const background = getComputedStyle(marked).backgroundColor;
          const row = paint(base, background);
          expect(distance(row, paint(base))).to.be.greaterThan(mode === "dark" ? 50 : 20);

          const colors = [...marked.querySelectorAll(".tok")].map((token) => [
            token.textContent!,
            getComputedStyle(token).color,
          ]);
          colors.push(["code", getComputedStyle(plain).color]);
          colors.push(["line number", getComputedStyle(marked, "::before").color]);
          for (const [name, color] of colors) {
            expect(contrast(row, paint(base, background, color)), name).to.be.at.least(4.5);
          }

          el.language = "diff";
          el.highlighter = undefined;
          el.code = "+a\n+b\n-c";
          await el.updateComplete;
          for (const line of [lines(el)[0], lines(el)[2]]) {
            const changed = paint(base, getComputedStyle(line).backgroundColor);
            expect(distance(row, changed)).to.be.greaterThan(20);
          }

          el.style.setProperty("--loomi-code-highlight-bg", "rgb(1, 2, 3)");
          expect(getComputedStyle(lines(el)[1]).backgroundColor).to.equal("rgb(1, 2, 3)");
        });
      }
    });

    it("dims the numbers, and takes their color from --loomi-code-line-number", async () => {
      const el = await block("a\nb", { lineNumbers: true, highlightLines: "2" });
      const colors = () => lines(el).map((line) => getComputedStyle(line, "::before").color);
      const text = getComputedStyle(lines(el)[0]).color;
      expect(colors()).to.not.include(text);
      el.style.setProperty("--loomi-text-faint", "rgb(4, 5, 6)");
      expect(colors()[0]).to.equal("rgb(4, 5, 6)");
      el.style.setProperty("--loomi-code-line-number", "rgb(1, 2, 3)");
      expect(colors()).to.deep.equal(["rgb(1, 2, 3)", "rgb(1, 2, 3)"]);
    });

    it("gives empty lines the same height as the others", async () => {
      const el = await block("a\n\nb");
      const [a, empty] = lines(el).map((line) => line.offsetHeight);
      expect(a).to.be.greaterThan(0);
      expect(empty).to.equal(a);
    });
  });

  describe("scrolling and wrapping", () => {
    const long = "word ".repeat(200).trim();

    it("is focusable only while there is something to scroll to", async () => {
      const el = await block("short");
      expect(pre(el).hasAttribute("tabindex")).to.equal(false);
      el.code = long;
      await waitUntil(() => pre(el).getAttribute("tabindex") === "0");
      expect(el.offsetWidth).to.be.at.most(el.parentElement!.offsetWidth);
      el.wrap = true;
      await waitUntil(() => !pre(el).hasAttribute("tabindex"));
      expect(lines(el)[0].offsetHeight).to.be.greaterThan(40);
    });

    it("notices when it is resized", async () => {
      const el = await block("a".repeat(40));
      expect(pre(el).hasAttribute("tabindex")).to.equal(false);
      el.style.width = "120px";
      await waitUntil(() => pre(el).getAttribute("tabindex") === "0");
    });

    it("paints a highlighted line to the end of the longest line", async () => {
      const el = await block(`short\n${long}`, { highlightLines: "1" });
      const [short, longest] = lines(el);
      expect(short.offsetWidth).to.equal(longest.offsetWidth);
      expect(short.offsetWidth).to.be.at.least(pre(el).scrollWidth - 1);
    });

    it("stays left to right on a right-to-left page", async () => {
      const el = await block("a = 1;");
      el.dir = "rtl";
      expect(getComputedStyle(lines(el)[0]).direction).to.equal("ltr");
    });
  });

  describe("header", () => {
    const text = (el: LoomiCodeBlock) =>
      [...root(el).querySelectorAll(".loomi-code-header span")].map((span) => span.textContent);

    it("shows the filename and the language's full name", async () => {
      const el = await block("a", { filename: "routes/web.php", language: "ts" });
      expect(text(el)).to.deep.equal(["routes/web.php", "TypeScript"]);
      expect(pre(el).getAttribute("aria-label")).to.equal("Code: routes/web.php");
      el.label = "Example route";
      await el.updateComplete;
      expect(pre(el).getAttribute("aria-label")).to.equal("Example route");
    });

    it("can leave out every part, and then the header itself", async () => {
      const el = await fixture<LoomiCodeBlock>(html`
        <loomi-code-block language="js" show-copy="false" show-language="false">a</loomi-code-block>
      `);
      expect(root(el).querySelector(".loomi-code-header")).to.equal(null);
    });

    it("translates its text", async () => {
      defineLoomiTranslations("qa", { codeBlock: { copy: "COPY", label: "CODE" } });
      const el = await block("a", { locale: "qa" });
      expect(root(el).querySelector("loomi-clipboard")!.getAttribute("copy-label")).to.equal(
        "COPY",
      );
      expect(pre(el).getAttribute("aria-label")).to.equal("CODE");
    });
  });

  it("copies the code as written and reports it", async () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => void (copied = value) },
    });
    try {
      const code = "function a() {\n\n  return `<b>`;\n}";
      const el = await block(code, { language: "js", lineNumbers: true });
      const event = oneEvent(el, "loomi-copied");
      root(el)
        .querySelector("loomi-clipboard")!
        .shadowRoot!.querySelector<HTMLButtonElement>("button")!
        .click();
      expect((await event).detail.value).to.equal(code);
      expect((await event).target).to.equal(el);
      expect(copied).to.equal(code);
    } finally {
      if (original) Object.defineProperty(navigator, "clipboard", original);
      else delete (navigator as { clipboard?: Clipboard }).clipboard;
    }
  });

  for (const mode of ["light", "dark"]) {
    it(`is accessible with every feature on in ${mode} mode`, async () => {
      document.documentElement.classList.toggle("dark", mode === "dark");
      try {
        const el = await block(
          '// Total\nimport { a } from "b";\nclass Cart { total = 1; }\nrun(true, <b />, c.d);\n' +
            "x".repeat(400),
          { language: "jsx", filename: "cart.jsx", lineNumbers: true, highlightLines: "1-4" },
        );
        await waitUntil(() => pre(el).hasAttribute("tabindex"));
        await expect(el).to.be.accessible();
      } finally {
        document.documentElement.classList.remove("dark");
      }
    });
  }
});
