import "@lit-labs/ssr-client/lit-element-hydrate-support.js";
import type { LitElement, PropertyDeclaration } from "lit";

/**
 * Lit's hydration support, plus a fix for values changed before an element hydrates.
 *
 * ```js
 * import "@loomidev/ssr/hydrate";
 *
 * await import("./components.js"); // imports the LoomiUI components
 * ```
 *
 * Hydration takes the server's HTML as the result of the first render. If a script changes a
 * property between the element being defined and that render, the new value is never shown.
 * This hydrates with the values the server had, then applies the changes as a normal update.
 *
 * It works through the hook `lit-element` reads once, while loading, so it must run first.
 */

/** The overridable parts of LitElement's prototype; `performUpdate` is protected in the types. */
interface UpdatingPrototype {
  connectedCallback(): void;
  requestUpdate(name?: PropertyKey, old?: unknown, options?: PropertyDeclaration): void;
  performUpdate(): void;
}
type HydrateSupport = (context: { LitElement: typeof LitElement }) => void;

const scope = globalThis as { litElementHydrateSupport?: HydrateSupport };
const litSupport = scope.litElementHydrateSupport;

/** Per element awaiting hydration: the changed properties and the values the server had. */
const changes = new WeakMap<LitElement, Map<PropertyKey, unknown>>();

scope.litElementHydrateSupport = (context) => {
  litSupport?.(context);
  const proto = context.LitElement.prototype as unknown as UpdatingPrototype;
  const { connectedCallback, requestUpdate, performUpdate } = proto;

  proto.connectedCallback = function (this: LitElement) {
    connectedCallback.call(this);
    // An element inside another component's shadow root is marked `defer-hydration`. Its
    // parent sets its properties while hydrating, and those are the server's values too.
    if (
      this.shadowRoot?.firstChild &&
      !this.hasUpdated &&
      !this.hasAttribute("defer-hydration") &&
      !changes.has(this)
    ) {
      changes.set(this, new Map());
    }
  };

  proto.requestUpdate = function (
    this: LitElement,
    ...args: Parameters<UpdatingPrototype["requestUpdate"]>
  ) {
    const [name, old, options] = args;
    const early = changes.get(this);
    // Internal state isn't the page's to change, so leave it as it is.
    if (early && name !== undefined && args.length > 1 && !options?.state && !early.has(name)) {
      early.set(name, old);
    }
    // Forward everything: Lit passes arguments its types don't list.
    requestUpdate.apply(this, args);
  };

  proto.performUpdate = function (this: LitElement) {
    const early = changes.get(this);
    changes.delete(this);
    if (!early?.size) {
      performUpdate.call(this);
      return;
    }
    const self = this as unknown as Record<PropertyKey, unknown>;
    const wanted = [...early.keys()].map((name) => [name, self[name]] as const);
    for (const [name, old] of early) self[name] = old;
    try {
      performUpdate.call(this);
    } finally {
      for (const [name, value] of wanted) self[name] = value;
    }
    // Straight away, so `updateComplete` still covers the change.
    performUpdate.call(this);
  };
};
