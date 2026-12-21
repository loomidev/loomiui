import {
  createElement,
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ForwardRefExoticComponent,
  type MutableRefObject,
  type Ref,
} from "react";

type EventsMap = Record<string, string>;
type AnyProps = Record<string, unknown>;

// React warns about layout effects on the server, where neither kind runs anyway.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Elements that move themselves to <body> while open. React adds a new sibling by inserting it
 * before the next element it rendered, and throws if that element has gone, so these get a
 * wrapper that stays put. `display: contents` keeps it out of the layout.
 */
const MOVES_WHILE_OPEN = new Set([
  "loomi-modal",
  "loomi-drawer",
  "loomi-lightbox-image",
  "loomi-photo-gallery",
  "loomi-floating-panel",
]);

const camelCase = (name: string) =>
  name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

export function createComponent<T extends HTMLElement = HTMLElement>(
  tagName: string,
  events: EventsMap,
  // camelCase prop name → hyphenated HTML attribute name (e.g. { labelKey: "label-key" })
  attrAliases: Record<string, string> = {},
): ForwardRefExoticComponent<AnyProps & { ref?: Ref<T> }> {
  const propToEvent = new Map<string, string>();
  for (const [eventName, propName] of Object.entries(events)) {
    propToEvent.set(propName, eventName);
  }
  const eventPropNames = new Set(propToEvent.keys());

  const Component = forwardRef<T, AnyProps>((props, forwardedRef) => {
    const elementRef = useRef<T | null>(null);

    // Keep latest event callbacks in a ref to avoid re-attaching listeners on every render
    const callbacksRef = useRef<Record<string, ((e: Event) => void) | undefined>>({});
    for (const propName of eventPropNames) {
      callbacksRef.current[propName] = props[propName] as ((e: Event) => void) | undefined;
    }

    // Merged ref: populates both our internal ref and the forwarded ref
    const setRef = useCallback(
      (el: T | null) => {
        elementRef.current = el;
        if (typeof forwardedRef === "function") {
          forwardedRef(el);
        } else if (forwardedRef != null) {
          (forwardedRef as MutableRefObject<T | null>).current = el;
        }
      },
      [forwardedRef],
    );

    // Attach DOM event listeners once on mount; stable handlers read latest callbacks from ref
    useEffect(() => {
      const el = elementRef.current;
      if (!el) return;
      const listeners: Array<[string, (e: Event) => void]> = [];
      for (const [propName, eventName] of propToEvent) {
        const handler = (e: Event) => callbacksRef.current[propName]?.(e);
        el.addEventListener(eventName, handler);
        listeners.push([eventName, handler]);
      }
      return () => {
        for (const [eventName, handler] of listeners) {
          el.removeEventListener(eventName, handler);
        }
      };
    }, []); // propToEvent and callbacksRef are stable across renders

    // Set object/array props directly on the DOM element after every render.
    // Bypasses React's attribute serialization for custom element properties.
    useEffect(() => {
      const el = elementRef.current;
      if (!el) return;
      for (const [key, value] of Object.entries(props)) {
        if (key === "children" || key === "style" || key === "className" || eventPropNames.has(key))
          continue;
        if (value !== null && typeof value === "object") {
          (el as unknown as Record<string, unknown>)[key] = value;
        }
      }
    });

    // An open overlay lives on <body>. React removes an element from the parent it rendered it
    // into and throws when it isn't there, so put it back first. This cleanup runs before that.
    useIsomorphicLayoutEffect(() => {
      const el = elementRef.current;
      const parent = el?.parentNode;
      return () => {
        if (el && parent && el.parentNode !== parent) parent.appendChild(el);
      };
    }, []);

    // Set boolean props as properties. React drops an attribute whose value is `false`, which
    // would leave an option that is on by default (`showActionButtons`, say) switched on.
    // Only a changed value is written, so a re-render doesn't undo what the element did
    // itself, such as a modal opened with `show()`.
    const booleansRef = useRef<Record<string, boolean>>({});
    useIsomorphicLayoutEffect(() => {
      const el = elementRef.current as unknown as Record<string, unknown> | null;
      if (!el) return;
      for (const [key, value] of Object.entries(props)) {
        if (typeof value !== "boolean" || key === "children") continue;
        const property = camelCase(key);
        if (booleansRef.current[property] === value || !(property in el)) continue;
        booleansRef.current[property] = value;
        if (el[property] !== value) el[property] = value;
      }
    });

    // Build the props to pass to React's createElement:
    // - translate camelCase aliases to their hyphenated attribute names
    // - keep scalars (string/number/boolean), style, className, children
    // - exclude event callbacks and object/array values (handled above)
    const htmlProps: AnyProps = { ref: setRef };
    for (const [key, value] of Object.entries(props)) {
      if (eventPropNames.has(key)) continue;
      const isReactProp = key === "style" || key === "children";
      if (!isReactProp && value !== null && typeof value === "object") continue;
      const attrName = attrAliases[key] ?? key;
      htmlProps[attrName] = value;
    }

    const element = createElement(tagName, htmlProps);
    if (!MOVES_WHILE_OPEN.has(tagName)) return element;
    return createElement(
      "span",
      { style: { display: "contents" }, slot: props.slot as string | undefined },
      element,
    );
  });

  Component.displayName = tagName;
  return Component as unknown as ForwardRefExoticComponent<AnyProps & { ref?: Ref<T> }>;
}
