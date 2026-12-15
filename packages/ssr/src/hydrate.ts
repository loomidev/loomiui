/**
 * Lit's hydration support, for apps that render LoomiUI on the server.
 *
 * ```js
 * import "@loomidev/ssr/hydrate";
 *
 * await import("./components.js"); // imports the LoomiUI components
 * ```
 *
 * The same as importing `@lit-labs/ssr-client/lit-element-hydrate-support.js`. Values a
 * script changes before an element hydrates are shown either way: the components handle that
 * themselves.
 *
 * It works through the hook `lit-element` reads once, while loading, so it must run first.
 */
import "@lit-labs/ssr-client/lit-element-hydrate-support.js";
