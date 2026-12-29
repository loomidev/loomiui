/**
 * What a control sends with its form, read back the same way for every control:
 * a string for a single value, an array when it sends several entries (`<select
 * multiple>`-style), or `null` when it sends nothing (an unchecked toggle, an empty
 * multi-select).
 */
export type LoomiFormValue = string | string[] | null;

const lastValue = new WeakMap<ElementInternals, LoomiFormValue>();

function entryText(entry: FormDataEntryValue): string {
  return typeof entry === "string" ? entry : entry.name;
}

function toFormValue(value: File | string | FormData | null): LoomiFormValue {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") return value;
  if (value instanceof FormData) {
    const entries = Array.from(value.values(), entryText);
    return entries.length ? entries : null;
  }
  return value.name;
}

/**
 * `attachInternals()`, plus a record of each value the control passes to
 * `setFormValue`, so {@link readFormValue} can report it as `formValue`.
 */
export function attachFormInternals(host: HTMLElement): ElementInternals {
  const internals = host.attachInternals();
  const setFormValue = internals.setFormValue.bind(internals);
  internals.setFormValue = (value, state) => {
    lastValue.set(internals, toFormValue(value));
    setFormValue(value, state);
  };
  return internals;
}

/** The value a control last gave its form; `null` before it has given one. */
export function readFormValue(internals: ElementInternals): LoomiFormValue {
  return lastValue.get(internals) ?? null;
}

interface FlushableElement {
  isConnected: boolean;
  renderRoot?: unknown;
  isUpdatePending: boolean;
  performUpdate(): void;
  requestUpdate(name?: PropertyKey, oldValue?: unknown, options?: unknown): void;
}

const updating = new WeakSet<object>();

/**
 * Makes a value set from script reach the form straight away, as it does for a
 * native `<input>`: setting one of `props` on a connected control runs its pending
 * update at once, so `new FormData(form)` or a submit on the next line sends the
 * new value. Like a native field, the set fires no `input` or `change` event.
 *
 * Call once after the class is defined. Sets made while the control is already
 * updating keep Lit's usual timing.
 */
export function submitValueOnSet(ctor: { prototype: object }, props: readonly PropertyKey[]): void {
  const proto = ctor.prototype as FlushableElement;
  const performUpdate = proto.performUpdate;
  const requestUpdate = proto.requestUpdate;

  proto.performUpdate = function (this: FlushableElement): void {
    updating.add(this);
    try {
      performUpdate.call(this);
    } finally {
      updating.delete(this);
    }
  };
  proto.requestUpdate = function (
    this: FlushableElement,
    name?: PropertyKey,
    oldValue?: unknown,
    options?: unknown,
  ): void {
    requestUpdate.call(this, name, oldValue, options);
    if (
      name !== undefined &&
      props.includes(name) &&
      this.isConnected &&
      // Lit creates the render root in connectedCallback, after the constructor; an
      // element upgraded in place is connected while its fields are still being set.
      this.renderRoot !== undefined &&
      this.isUpdatePending &&
      !updating.has(this)
    ) {
      this.performUpdate();
    }
  };
}
