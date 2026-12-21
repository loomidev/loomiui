/**
 * A small, dependency-free tokenizer for the languages people most often put in docs. It
 * works out what each piece of text is from the text around it rather than parsing the
 * language, so unusual syntax can be coloured wrongly, but the text itself is never changed:
 * joining every token's `text` always gives back the input.
 */

/**
 * One piece of highlighted code. `type` uses Prism's token names (`keyword`, `string`,
 * `class-name`, …); a token without one is plain text.
 */
export interface LoomiCodeToken {
  text: string;
  type?: string;
  /** Any CSS color. Overrides the color `type` would give. */
  color?: string;
}

/** What a rule can look at besides its own match. */
interface Context {
  code: string;
  /** Where the match starts. */
  pos: number;
  /** Where the match ends. */
  end: number;
  /** The previous token that wasn't whitespace, and its type. */
  prev: string;
  prevType?: string;
}

type TypeOf = string | undefined | ((text: string, context: Context) => string | undefined);

/** A sticky pattern, the type it gives, and an optional condition for trying it. */
type Rule = [pattern: RegExp, type: TypeOf, when?: (context: Context) => boolean];
type Grammar = (code: string) => LoomiCodeToken[];

const words = (list: string): Set<string> => new Set(list.split(" "));

const SPACE: Rule = [/\s+/y, undefined];
const BLOCK_COMMENT: Rule = [/\/\*[\s\S]*?(?:\*\/|$)/y, "comment"];
const LINE_COMMENT: Rule = [/\/\/.*/y, "comment"];
const DOUBLE_QUOTED: Rule = [/"(?:\\[\s\S]|[^"\\\n])*"?/y, "string"];
const SINGLE_QUOTED: Rule = [/'(?:\\[\s\S]|[^'\\\n])*'?/y, "string"];
const NUMBER: Rule = [
  /0[xX][\da-fA-F_]+n?|0[bB][01_]+n?|0[oO][0-7_]+n?|(?:\d[\d_]*(?:\.\d[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?/y,
  "number",
];
const PUNCTUATION: Rule = [/\?\.|\.{3}|[{}()[\];,.]/y, "punctuation"];
const OPERATOR: Rule = [/[=!<>+\-*%&|^~?:@]+|\//y, "operator"];

const nextChar = ({ code, end }: Context): string => {
  while (code[end] === " " || code[end] === "\t") end++;
  return code[end] ?? "";
};

/** Whether only spaces come before `pos` on its line. */
const atLineStart = ({ code, pos }: Context): boolean => {
  while (code[pos - 1] === " " || code[pos - 1] === "\t") pos--;
  return pos === 0 || code[pos - 1] === "\n";
};

const afterSpace = ({ code, pos }: Context): boolean => pos === 0 || /\s/.test(code[pos - 1]);

const looksLikeClass = (word: string): boolean => /^\p{Lu}.*\p{Ll}/su.test(word);

/** Runs `rules` over `code` from `start`, until the end or until `stop` says so. */
function scan(
  code: string,
  rules: Rule[],
  start = 0,
  stop?: (context: Context) => boolean,
): { tokens: LoomiCodeToken[]; end: number } {
  const tokens: LoomiCodeToken[] = [];
  const context: Context = { code, pos: start, end: start, prev: "" };
  const push = (text: string, type?: string): void => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === type) last.text += text;
    else tokens.push(type ? { text, type } : { text });
  };

  scanning: while (context.pos < code.length) {
    if (stop?.(context)) break;
    for (const [pattern, type, when] of rules) {
      context.end = context.pos;
      if (when && !when(context)) continue;
      pattern.lastIndex = context.pos;
      const text = pattern.exec(code)?.[0];
      if (!text) continue;
      context.end = context.pos + text.length;
      const resolved = typeof type === "function" ? type(text, context) : type;
      push(text, resolved);
      if (text.trim()) {
        context.prev = text;
        context.prevType = resolved;
      }
      context.pos = context.end;
      continue scanning;
    }
    const char = String.fromCodePoint(code.codePointAt(context.pos)!);
    push(char);
    if (char.trim()) {
      context.prev = char;
      context.prevType = undefined;
    }
    context.pos += char.length;
  }
  return { tokens, end: context.pos };
}

const grammar =
  (rules: Rule[]): Grammar =>
  (code) =>
    scan(code, rules).tokens;

// ---- JavaScript and TypeScript ----

const JS_KEYWORDS =
  "async await break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield";
/** Words that are only keywords in some positions, and are ordinary names elsewhere. */
const JS_SOFT = "as from get of set static";
const TS_SOFT =
  "abstract asserts declare enum implements infer interface is keyof module namespace override private protected public readonly satisfies type unique";
const TS_TYPES = words("any bigint boolean never number object string symbol unknown");
const JS_LITERALS = words("true false null undefined NaN Infinity");
/** Keywords a regular expression can follow. */
const BEFORE_REGEX = words("return typeof case in of delete void throw new else do yield await");

function scriptRules(typed: boolean): Rule[] {
  const keywords = words(JS_KEYWORDS);
  const soft = words(typed ? `${JS_SOFT} ${TS_SOFT}` : JS_SOFT);
  return [
    SPACE,
    BLOCK_COMMENT,
    LINE_COMMENT,
    DOUBLE_QUOTED,
    SINGLE_QUOTED,
    [
      /\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\[\n])+\/[a-z]*/y,
      "regex",
      ({ prev }) => /^$|=>$|[=(,:;!&|?{[+\-*%~^]$/.test(prev) || BEFORE_REGEX.has(prev),
    ],
    NUMBER,
    [
      /[#@]?[\p{L}_$][\p{L}\p{N}_$]*/uy,
      (word, context) => {
        const { prev, code, end } = context;
        const next = nextChar(context);
        if (word[0] === "@") return "function";
        if (prev === "." || prev === "?.") return next === "(" ? "function" : "property";
        if (
          word !== "default" &&
          /^[{,(;]$/.test(prev) &&
          /^\??\s*:/.test(code.slice(end, end + 40).trimStart())
        )
          return "property";
        if (keywords.has(word)) return "keyword";
        if (JS_LITERALS.has(word)) return "boolean";
        if (soft.has(word) && /^\s+[\p{L}_$#{*"'[]/u.test(code.slice(end, end + 40))) {
          return "keyword";
        }
        if (typed && TS_TYPES.has(word) && (/[:|&]$/.test(prev) || !/[=(]/.test(next)))
          return "builtin";
        if (looksLikeClass(word)) return "class-name";
        return next === "(" ? "function" : undefined;
      },
    ],
    PUNCTUATION,
    OPERATOR,
  ];
}

const matchAt = (pattern: RegExp, code: string, pos: number): RegExpExecArray | null => {
  pattern.lastIndex = pos;
  return pattern.exec(code);
};

/** The start of a JSX tag or fragment. `<T extends …>` and `<T,>` are type parameters. */
const JSX_TAG =
  /(<\/?)(?:([\p{L}_$][\p{L}\p{N}_$.:-]*)(?=[\s/>]|$)(?!\s+extends\s+[^\s=>/])|(?=>))/uy;

const JSX_ATTRIBUTE_RULES: Rule[] = [
  SPACE,
  BLOCK_COMMENT,
  [/"[^"]*"?|'[^']*'?|`[^`]*`?/y, "attr-value"],
  [/[=/]/y, "punctuation"],
  [/[^\s=>"'`/{}]+/y, "attr-name"],
];

/** Whether the `<` at `pos` starts JSX, rather than a comparison or type arguments. */
function startsJsx(context: Context): boolean {
  const { code, pos, prev, prevType } = context;
  if (!matchAt(JSX_TAG, code, pos)) return false;
  return (
    code[pos + 1] === "/" ||
    /^$|=>$|[=({[?:&|,;]$/.test(prev) ||
    prev === "default" ||
    BEFORE_REGEX.has(prev) ||
    (atLineStart(context) && (prevType === "string" || prev === "}" || prev === ")"))
  );
}

/** Template literals and JSX expressions nested deeper than this are left as plain strings. */
const MAX_NESTING = 20;

/**
 * Template literals and JSX hold code of their own, which can hold more of either, so they
 * are split out here and everything between them goes through the ordinary rules.
 */
function script(typed: boolean, withJsx: boolean, astro = false): Grammar {
  const rules = scriptRules(typed);

  const run = (code: string, start: number, level: number) => {
    const tokens: LoomiCodeToken[] = [];
    let pos = start;
    let depth = 0;
    while (pos < code.length) {
      const part = scan(code, rules, pos, (context) => {
        const char = code[context.pos];
        if (char === "`") return true;
        if (withJsx && char === "<" && startsJsx(context)) return true;
        if (level && char === "{") depth++;
        return level > 0 && char === "}" && depth-- === 0;
      });
      tokens.push(...part.tokens);
      pos = part.end;
      if (code[pos] === "`") pos = template(code, pos, tokens, level);
      else if (code[pos] === "<") pos = jsx(code, pos, tokens, level);
      else break;
    }
    return { tokens, end: pos };
  };

  const template = (
    code: string,
    start: number,
    tokens: LoomiCodeToken[],
    level: number,
  ): number => {
    let from = start;
    let pos = start + 1;
    while (pos < code.length) {
      if (code[pos] === "\\") {
        pos += 2;
      } else if (code[pos] === "`") {
        pos++;
        break;
      } else if (level < MAX_NESTING && code.startsWith("${", pos)) {
        tokens.push({ text: code.slice(from, pos), type: "string" });
        tokens.push({ text: "${", type: "punctuation" });
        const inner = run(code, pos + 2, level + 1);
        tokens.push(...inner.tokens);
        from = pos = inner.end;
        if (code[pos] === "}") {
          tokens.push({ text: "}", type: "punctuation" });
          from = ++pos;
        }
      } else {
        pos++;
      }
    }
    pos = Math.min(pos, code.length);
    if (pos > from) tokens.push({ text: code.slice(from, pos), type: "string" });
    return pos;
  };

  /** Reads `{…}` at `start` as code. */
  const expression = (code: string, start: number, tokens: LoomiCodeToken[], level: number) => {
    tokens.push({ text: "{", type: "punctuation" });
    const inner = run(code, start + 1, level + 1);
    tokens.push(...inner.tokens);
    if (code[inner.end] !== "}") return inner.end;
    tokens.push({ text: "}", type: "punctuation" });
    return inner.end + 1;
  };

  /**
   * Reads a whole element at `start`, so that the text inside it isn't taken for code. With
   * `toEnd`, reads everything from `start` on as elements and text.
   */
  const jsx = (
    code: string,
    start: number,
    tokens: LoomiCodeToken[],
    level: number,
    toEnd = false,
  ): number => {
    const lastClose = new Map<string, number>();
    const isClosedAfter = (name: string, from: number): boolean => {
      if (!lastClose.has(name)) lastClose.set(name, code.lastIndexOf(`</${name || ">"}`));
      return lastClose.get(name)! >= from;
    };
    let open = 0;
    let pos = start;

    while (pos < code.length) {
      const tag = matchAt(JSX_TAG, code, pos);
      if (!tag) {
        const comment = matchAt(/<!--[\s\S]*?(?:-->|$)|<![a-zA-Z][^>]*>?/y, code, pos);
        if (comment) {
          tokens.push({ text: comment[0], type: "comment" });
          pos += comment[0].length;
        } else if (code[pos] === "{" && level < MAX_NESTING) {
          pos = expression(code, pos, tokens, level);
        } else {
          const text = matchAt(/[^][^<{]*/y, code, pos)![0];
          tokens.push({ text });
          pos += text.length;
        }
        continue;
      }

      const [, bracket, name = ""] = tag;
      tokens.push({ text: bracket, type: "punctuation" });
      if (name) tokens.push({ text: name, type: "tag" });
      const attributesFrom = (pos += bracket.length + name.length);
      while (pos < code.length && code[pos] !== ">") {
        if (code[pos] === "{" && level < MAX_NESTING) {
          pos = expression(code, pos, tokens, level);
          continue;
        }
        const part = scan(code, JSX_ATTRIBUTE_RULES, pos, ({ pos: at }) =>
          at > pos ? code[at] === "{" || code[at] === ">" : false,
        );
        tokens.push(...part.tokens);
        pos = part.end;
      }
      const attributes = code.slice(attributesFrom, pos);
      if (code[pos] === ">") {
        tokens.push({ text: ">", type: "punctuation" });
        pos++;
      }

      // An element nothing closes is part of a longer example: only its tag is JSX.
      if (bracket === "</") {
        open--;
      } else if (!attributes.endsWith("/")) {
        if (astro) pos = embedded(code, pos, name, attributes, tokens);
        if (isClosedAfter(name, pos)) open++;
      }
      if (open <= 0 && !toEnd) break;
    }
    return pos;
  };

  if (astro) {
    return (code) => {
      const tokens: LoomiCodeToken[] = [];
      const fence = /^(\s*)(---)([ \t]*\n(?:[^]*?\n)??)(?:(---)(?=[ \t]*(?:\n|$))|$)/.exec(code);
      if (fence) {
        const [, before, opening, source, closing] = fence;
        if (before) tokens.push({ text: before });
        tokens.push({ text: opening, type: "punctuation" }, ...typescript(source));
        if (closing) tokens.push({ text: closing, type: "punctuation" });
      }
      jsx(code, fence?.[0].length ?? 0, tokens, 0, true);
      return tokens;
    };
  }
  return (code) => run(code, 0, 0).tokens;
}

// ---- CSS ----

// The look-aheads are capped so a very long line can't make them slow.
const CSS_RULES: Rule[] = [
  SPACE,
  BLOCK_COMMENT,
  DOUBLE_QUOTED,
  SINGLE_QUOTED,
  [/url\([^)"'\n]*\)/y, "string"],
  [LINE_COMMENT[0], "comment"],
  [/@[\w-]+/y, "keyword"],
  [/!\w+/y, "keyword"],
  [/#[\da-fA-F]{3,8}\b(?![^;{}]{0,500}\{)/y, "number"],
  [/[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:%|[a-zA-Z]+)?/y, "number"],
  [/[\w-]+(?=\s*:)/y, "property", ({ prev }) => prev === "("],
  [/(?:--|\$)?[a-zA-Z_][\w-]*(?=\s*:[^{};]{0,500}(?:[;}]|$))/y, "property"],
  [/--[\w-]+|\$[\w-]+/y, "variable"],
  [/[.#%&][\w-]+/y, "class-name"],
  [/::?[a-zA-Z-]+/y, "keyword", ({ prevType }) => prevType !== "property"],
  [/(?:and|or|not|only|from|to)(?![\w-])/y, "keyword"],
  [/[\w-]+(?=\()/y, "function"],
  [/[\w-]+(?=[^;{}]{0,500}\{)/y, "tag"],
  [/[\w-]+/y, undefined],
  PUNCTUATION,
  OPERATOR,
];

// ---- JSON ----

const JSON_RULES: Rule[] = [
  SPACE,
  BLOCK_COMMENT,
  LINE_COMMENT,
  [DOUBLE_QUOTED[0], (_text, context) => (nextChar(context) === ":" ? "property" : "string")],
  [/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, "number"],
  [/(?:true|false|null)\b/y, "boolean"],
  [/[{}[\],:]/y, "punctuation"],
];

// ---- Shell ----

const BASH_KEYWORDS = words(
  "if then else elif fi for while until do done case esac in function return export local readonly declare unset select",
);
/** Tokens a new command starts after. */
const BEFORE_COMMAND = words("| || && ; ( $( ` $ ! then do else if elif while until sudo");

const BASH_RULES: Rule[] = [
  SPACE,
  [/#.*/y, "comment", afterSpace],
  [/"(?:\\[\s\S]|[^"\\])*"?/y, "string"],
  [/'[^']*'?/y, "string"],
  [/\$\(/y, "punctuation"],
  [/\$(?:\{[^}\n]{0,200}\}|\w+|[#@*?!$-])/y, "variable"],
  [
    /[A-Za-z_]\w*(?=\+?=)/y,
    "variable",
    (context) => context.prevType === "keyword" || atLineStart(context),
  ],
  [/--?[A-Za-z][\w-]*/y, "attr-name", afterSpace],
  [
    /(?:\\.|[^\s"'`$|&;<>(){}=\\])+/y,
    (word, context) => {
      const { code, pos, prev } = context;
      if (/^\d+(?:\.\d+)?$/.test(word)) return "number";
      // A line ending in a backslash carries on the command above it.
      const starts =
        atLineStart(context) && !/\\\n[ \t]*$/.test(code.slice(Math.max(0, pos - 200), pos));
      if (!starts && !BEFORE_COMMAND.has(prev)) {
        return word === "in" || word === "do" || word === "then" ? "keyword" : undefined;
      }
      if (BASH_KEYWORDS.has(word)) return "keyword";
      return /^[\w./~@-]+$/.test(word) ? "function" : undefined;
    },
  ],
  [/&&|\|\||[|&;<>=!]+/y, "operator"],
  [/[(){}[\]`$]/y, "punctuation"],
];

// ---- SQL ----

const SQL_KEYWORDS = words(
  "add all alter and any as asc auto_increment begin between by cascade case check column commit constraint create cross database default delete desc distinct drop else end except exists explain foreign from full function grant group having if in index inner insert intersect into is join key left like ilike limit natural not offset on or order outer over partition primary procedure recursive references returning revoke right rollback row rows select set table temporary then to transaction trigger truncate union unique update using values view when where window with",
);
const SQL_TYPES = words(
  "bigint blob boolean char date datetime decimal double float int integer json jsonb numeric real serial smallint text time timestamp timestamptz tinyint uuid varchar",
);

const SQL_RULES: Rule[] = [
  SPACE,
  BLOCK_COMMENT,
  [/--.*/y, "comment"],
  [/'(?:''|\\[\s\S]|[^'\\])*'?/y, "string"],
  [/"[^"\n]*"?|`[^`\n]*`?/y, "property"],
  NUMBER,
  [/[@:$][A-Za-z_]\w*|\$\d+/y, "variable", ({ prev }) => prev !== ":"],
  [
    /[\p{L}_][\p{L}\p{N}_$]*/uy,
    (word, context) => {
      const lower = word.toLowerCase();
      if (context.prev === ".") return undefined;
      if (SQL_KEYWORDS.has(lower)) return "keyword";
      if (lower === "true" || lower === "false" || lower === "null") return "boolean";
      if (SQL_TYPES.has(lower)) return "builtin";
      return nextChar(context) === "(" ? "function" : undefined;
    },
  ],
  PUNCTUATION,
  OPERATOR,
];

// ---- Python ----

const PYTHON_KEYWORDS = words(
  "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield",
);
const PYTHON_BUILTINS = words("bool bytes dict float frozenset int list object set str tuple type");

const PYTHON_RULES: Rule[] = [
  SPACE,
  [/#.*/y, "comment"],
  [/[rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/y, "string"],
  [/[rbfuRBFU]{0,2}(?:"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?)/y, "string"],
  [/@[\w.]+/y, "function", atLineStart],
  NUMBER,
  [
    /[\p{L}_][\p{L}\p{N}_]*/uy,
    (word, context) => {
      const next = nextChar(context);
      if (context.prev === ".") return next === "(" ? "function" : "property";
      if (PYTHON_KEYWORDS.has(word)) return "keyword";
      if (word === "True" || word === "False" || word === "None") return "boolean";
      if (word === "self" || word === "cls") return "variable";
      if (PYTHON_BUILTINS.has(word)) return "builtin";
      if (looksLikeClass(word)) return "class-name";
      return next === "(" ? "function" : undefined;
    },
  ],
  PUNCTUATION,
  OPERATOR,
];

// ---- YAML ----

const YAML_RULES: Rule[] = [
  SPACE,
  [/#.*/y, "comment", afterSpace],
  [/(?:---|\.\.\.)(?=\s|$)/y, "punctuation", atLineStart],
  [
    /[^\s#:,[\]{}"'&*!|>%@`-][^\n#:,[\]{}]*?(?=[ \t]*:(?:\s|$))/y,
    "property",
    (context) => /^[-{,?]$/.test(context.prev) || atLineStart(context),
  ],
  [DOUBLE_QUOTED[0], (_text, context) => (nextChar(context) === ":" ? "property" : "string")],
  [/'(?:''|[^'\n])*'?/y, (_text, context) => (nextChar(context) === ":" ? "property" : "string")],
  [/[&*!][^\s,[\]{}]+/y, "variable"],
  [/(?:true|false|null|yes|no|on|off|~)(?=[ \t]*(?:[,\]}\n]|$))/iy, "boolean"],
  [/[+-]?\d[\d_]*(?:\.\d+)?(?=[ \t]*(?:[,\]}\n]|$))/y, "number"],
  [/[-?|>][+-]?(?=\s|$)/y, "punctuation"],
  [/[{}[\],:]/y, "punctuation"],
  [/[^\s,[\]{}:]+(?::[^\s,[\]{}:]+)*/y, undefined],
];

// ---- PHP ----

const PHP_KEYWORDS = words(
  "abstract and as break callable case catch class clone const continue declare default do echo else elseif empty enum extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield",
);
const PHP_TYPES = words("array bool float int iterable mixed never object self parent string void");

const PHP_RULES: Rule[] = [
  SPACE,
  [/<\?(?:php|=)?|\?>/y, "keyword"],
  BLOCK_COMMENT,
  [/(?:\/\/|#(?!\[))(?:(?!\?>).)*/y, "comment"],
  [/"(?:\\[\s\S]|[^"\\])*"?/y, "string"],
  [/'(?:\\[\s\S]|[^'\\])*'?/y, "string"],
  [/<<<[ \t]*(["']?)(\w+)\1\n[\s\S]*?\n[ \t]*\2\b/y, "string"],
  [/\$\w+/y, "variable"],
  NUMBER,
  [
    /\\?[\p{L}_][\p{L}\p{N}_]*(?:\\[\p{L}_][\p{L}\p{N}_]*)*/uy,
    (word, context) => {
      const { prev, code, end } = context;
      const lower = word.toLowerCase();
      const next = nextChar(context);
      if (prev === "->" || prev === "?->") return next === "(" ? "function" : "property";
      if (prev === "::")
        return next === "(" ? "function" : lower === "class" ? "keyword" : "property";
      if (next === ":" && code[end] === ":" && code[end + 1] !== ":" && /^[(,]$/.test(prev)) {
        return "property";
      }
      if (lower === "true" || lower === "false" || lower === "null") return "boolean";
      if (PHP_KEYWORDS.has(lower)) return "keyword";
      if (PHP_TYPES.has(lower)) return next === "(" ? "function" : "builtin";
      if (word.includes("\\") || looksLikeClass(word)) return "class-name";
      return next === "(" ? "function" : undefined;
    },
  ],
  [/\?->|->|::|=>/y, "operator"],
  PUNCTUATION,
  OPERATOR,
];
const phpCode = grammar(PHP_RULES);

// ---- HTML ----

const TAG_RULES: Rule[] = [
  SPACE,
  [/"[^"]*"?|'[^']*'?/y, "attr-value"],
  [/[^\s>"']+/y, "attr-value", ({ prev }) => prev === "="],
  [/=/y, "punctuation"],
  [/[^\s=>"'/]+/y, "attr-name"],
  [/\//y, "punctuation"],
];
const MARKUP =
  /<!--[\s\S]*?(?:-->|$)|<\?[\s\S]*?(?:\?>|$)|<!(?:\[CDATA\[[\s\S]*?(?:\]\]>|$)|[^>]*>?)|(<\/?)([a-zA-Z][\w:.-]*)|&#?\w+;/g;

/**
 * What's inside <script> and <style> is another language, up to the closing tag. Reads it if
 * `name` is one of those, and gives the position after it.
 */
function embedded(
  code: string,
  pos: number,
  name: string,
  attributes: string,
  tokens: LoomiCodeToken[],
): number {
  const element = name.toLowerCase();
  if (element !== "script" && element !== "style") return pos;
  const rest = code.slice(pos);
  const close = rest.search(element === "script" ? /<\/script/i : /<\/style/i);
  const body = close < 0 ? rest : rest.slice(0, close);
  const inner = element === "style" ? css : /json|importmap/.test(attributes) ? json : javascript;
  tokens.push(...inner(body));
  return pos + body.length;
}

function markup(code: string): LoomiCodeToken[] {
  const tokens: LoomiCodeToken[] = [];
  const push = (text: string, type?: string): void => {
    if (text) tokens.push(type ? { text, type } : { text });
  };
  const pattern = new RegExp(MARKUP);
  let pos = 0;

  for (let match = pattern.exec(code); match; match = pattern.exec(code)) {
    const [text, bracket, name] = match;
    push(code.slice(pos, match.index));
    pos = match.index + text.length;
    if (!name) {
      if (/^<\?(?:php\b|=|\s)/.test(text)) tokens.push(...phpCode(text));
      else push(text, text[0] === "&" ? "entity" : "comment");
      pattern.lastIndex = pos;
      continue;
    }

    push(bracket, "punctuation");
    push(name, "tag");
    const attributes = scan(code, TAG_RULES, pos, ({ code: all, pos: at }) => all[at] === ">");
    tokens.push(...attributes.tokens);
    pos = attributes.end;
    if (code[pos] === ">") {
      push(">", "punctuation");
      pos++;
    }

    if (bracket === "<") {
      const source = attributes.tokens.map((token) => token.text).join("");
      pos = embedded(code, pos, name, source, tokens);
    }
    pattern.lastIndex = pos;
  }
  push(code.slice(pos));
  return tokens;
}

// ---- Diff ----

function diff(code: string): LoomiCodeToken[] {
  const lines = code.split("\n");
  // Lines the current hunk still has, which settles whether `--- a` is a header or a removed
  // line that starts with `--`.
  let removed = 0;
  let added = 0;
  let isHeader = false;

  return lines.flatMap((line, index) => {
    const hunk = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/.exec(line);
    const inHunk = removed > 0 || added > 0;
    const wasHeader = isHeader;
    isHeader = !inHunk && /^--- /.test(line) && /^\+\+\+ /.test(lines[index + 1] ?? "");
    let type: string | undefined;

    if (hunk) {
      removed = Number(hunk[1] ?? 1);
      added = Number(hunk[2] ?? 1);
      type = "keyword";
    } else if (line.startsWith("@@")) {
      type = "keyword";
    } else if (isHeader || (wasHeader && !inHunk)) {
      type = "comment";
    } else if (line[0] === "+") {
      type = "inserted";
      added--;
    } else if (line[0] === "-") {
      type = "deleted";
      removed--;
    } else if (line[0] === " " || !line) {
      removed--;
      added--;
    } else if (line[0] === "\\") {
      type = "comment";
    } else if (
      /^(?:diff|index|new|old|deleted|similarity|dissimilarity|rename|copy|Binary) /.test(line)
    ) {
      type = "comment";
      removed = added = 0;
    }
    const token: LoomiCodeToken = type ? { text: line, type } : { text: line };
    return index < lines.length - 1 ? [token, { text: "\n" }] : [token];
  });
}

const css = grammar(CSS_RULES);
const json = grammar(JSON_RULES);
const javascript = script(false, true);
const typescript = script(true, false);
const tsx = script(true, true);
const astro = script(true, true, true);
const bash = grammar(BASH_RULES);
const sql = grammar(SQL_RULES);
const python = grammar(PYTHON_RULES);
const yaml = grammar(YAML_RULES);
/** A PHP file can be a template, so with an opening tag anything outside it is HTML. */
const php: Grammar = (code) => (/<\?(?:php\b|=)/.test(code) ? markup(code) : phpCode(code));

// ---- Languages ----

/** Every accepted `language` value: the name shown for it, and how to highlight it. */
const LANGUAGES: Record<string, [label: string, grammar?: Grammar]> = {
  markup: ["HTML", markup],
  html: ["HTML", markup],
  xml: ["XML", markup],
  svg: ["SVG", markup],
  vue: ["Vue", markup],
  svelte: ["Svelte", markup],
  blade: ["Blade", markup],
  astro: ["Astro", astro],
  css: ["CSS", css],
  scss: ["SCSS", css],
  less: ["Less", css],
  javascript: ["JavaScript", javascript],
  js: ["JavaScript", javascript],
  mjs: ["JavaScript", javascript],
  cjs: ["JavaScript", javascript],
  jsx: ["JSX", javascript],
  typescript: ["TypeScript", typescript],
  ts: ["TypeScript", typescript],
  tsx: ["TSX", tsx],
  json: ["JSON", json],
  jsonc: ["JSON", json],
  php: ["PHP", php],
  bash: ["Bash", bash],
  sh: ["Shell", bash],
  shell: ["Shell", bash],
  zsh: ["Zsh", bash],
  sql: ["SQL", sql],
  python: ["Python", python],
  py: ["Python", python],
  yaml: ["YAML", yaml],
  yml: ["YAML", yaml],
  diff: ["Diff", diff],
  patch: ["Diff", diff],
  text: [""],
  txt: [""],
  plaintext: [""],
};

const lookUp = (language: string) => {
  const key = language.trim().toLowerCase();
  return Object.hasOwn(LANGUAGES, key) ? LANGUAGES[key] : undefined;
};

/** The name to show for a language: `js` is "JavaScript". Unknown ones are shown as given. */
export function codeLanguageLabel(language: string): string {
  return lookUp(language)?.[0] ?? language.trim();
}

/** Splits `code` into tokens. A language that isn't built in gives one plain token. */
export function tokenizeCode(code: string, language: string): LoomiCodeToken[] {
  return lookUp(language)?.[1]?.(code) ?? [{ text: code }];
}

/** Splits tokens at their line breaks, giving one list of tokens per line. */
export function splitTokenLines(tokens: readonly LoomiCodeToken[]): LoomiCodeToken[][] {
  const lines: LoomiCodeToken[][] = [[]];
  for (const token of tokens) {
    token.text.split("\n").forEach((text, index) => {
      if (index) lines.push([]);
      if (text) lines[lines.length - 1].push({ ...token, text });
    });
  }
  return lines;
}
