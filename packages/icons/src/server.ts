// `@loomidev/icons` as resolved under the `node` export condition (Node, Vite SSR, Astro,
// Next and other server renderers). Same API as index.ts, plus every Heroicon provided
// up front, so `icon="<name>"` is in the server-rendered HTML instead of popping in after
// hydration. Browsers never resolve this file and keep loading icons one at a time.
import "./all.js";

export * from "./index.js";
