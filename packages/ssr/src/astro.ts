import { renderLoomiInHtml, type RenderLoomiOptions } from "./index.js";

/**
 * Astro middleware that server-renders the `<loomi-*>` elements on every page.
 *
 * ```ts
 * // src/middleware.ts
 * import "@loomidev/components/button";
 * import { loomiMiddleware } from "@loomidev/ssr/astro";
 *
 * export const onRequest = loomiMiddleware();
 * ```
 *
 * It only relies on the `(context, next) => Response` shape, so it fits other frameworks whose
 * middleware works the same way.
 */
export function loomiMiddleware(
  options?: RenderLoomiOptions,
): (context: unknown, next: () => Promise<Response>) => Promise<Response> {
  return async (_context, next) => {
    const response = await next();
    if (!response.body || !response.headers.get("content-type")?.includes("text/html")) {
      return response;
    }
    const headers = new Headers(response.headers);
    // The body grows, so a length set upstream would cut it short.
    headers.delete("content-length");
    return new Response(renderLoomiInHtml(await response.text(), options), {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}
