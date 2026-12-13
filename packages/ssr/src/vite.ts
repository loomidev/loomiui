import { renderLoomiInHtml, type RenderLoomiOptions } from "./index.js";

export interface LoomiVitePlugin {
  name: string;
  transformIndexHtml: { order: "post"; handler: (html: string) => string };
}

/**
 * Vite plugin that server-renders the `<loomi-*>` elements in your HTML entry files.
 *
 * ```js
 * // vite.config.js
 * import "@loomidev/components/button";
 * import { loomiSsr } from "@loomidev/ssr/vite";
 *
 * export default { plugins: [loomiSsr()] };
 * ```
 */
export function loomiSsr(options?: RenderLoomiOptions): LoomiVitePlugin {
  return {
    name: "loomi-ssr",
    transformIndexHtml: { order: "post", handler: (html) => renderLoomiInHtml(html, options) },
  };
}
