import { css, type CSSResultGroup } from "lit";
import { fieldTopLabelStyles } from "./top-label.js";

export * from "./top-label.js";

/**
 * Keeps each field's existing label treatment by default, or places a compact,
 * always-visible label inside the top of the control.
 */
export type LoomiFieldLabelPosition = "default" | "inside";

/**
 * Label positions offered by the fields that support \`top\` — a plain label above the
 * box, outside its border: input, password, textarea, select, number, autocomplete,
 * tag-input, datepicker, timepicker and otp.
 */
export type LoomiTextFieldLabelPosition = LoomiFieldLabelPosition | "top";

/**
 * Shared sizing scale for form controls. Every field-style component (input, select,
 * datepicker, ...) offers the same five sizes from the canonical `LOOMI_SIZES` scale
 * (`tiny` through `big`, see `./size.ts`); these classes set the control vars the
 * component's own CSS consumes (`--loomi-control-height` / `-pad-x` / `-font-size`).
 * Compose via `static styles = loomiStyles(controlSizeStyles, fieldStyles, componentStyles)`.
 * The component's `:host` keeps default var values matching `.size-regular`, the default
 * size everywhere; `@loomidev/button` mirrors these heights, so equal size names give
 * equal control heights.
 *
 * Height and horizontal padding are scaled by `--loomi-density`, an unitless multiplier
 * (default 1) that a theme can set at `:root` to make every control more compact (< 1) or
 * spacious (> 1) at once, proportionally, without collapsing the per-size scale. It is
 * intentionally not declared on `:host`, so a `:root` value inherits through Shadow DOM.
 * Font size is deliberately left unscaled — density controls spacing, `size` controls type.
 * Under `(pointer: coarse)` the font size is floored at `--loomi-control-touch-font-size`
 * (default 1rem) so iOS Safari does not zoom when a control takes focus.
 */
export const controlSizeStyles: CSSResultGroup = css`
  .size-tiny {
    --loomi-control-height: calc(var(--loomi-density, 1) * 2rem);
    --loomi-control-pad-x: calc(var(--loomi-density, 1) * 0.625rem);
    --loomi-control-font-size: 0.75rem;
    font-size: var(--loomi-control-font-size);
  }
  .size-small {
    --loomi-control-height: calc(var(--loomi-density, 1) * 2.25rem);
    --loomi-control-pad-x: calc(var(--loomi-density, 1) * 0.75rem);
    --loomi-control-font-size: 0.875rem;
    font-size: var(--loomi-control-font-size);
  }
  .size-regular {
    --loomi-control-height: calc(var(--loomi-density, 1) * 2.5rem);
    --loomi-control-pad-x: calc(var(--loomi-density, 1) * 0.875rem);
    --loomi-control-font-size: 0.875rem;
    font-size: var(--loomi-control-font-size);
  }
  .size-medium {
    --loomi-control-height: calc(var(--loomi-density, 1) * 2.75rem);
    --loomi-control-pad-x: calc(var(--loomi-density, 1) * 1rem);
    --loomi-control-font-size: 1rem;
    font-size: var(--loomi-control-font-size);
  }
  .size-big {
    --loomi-control-height: calc(var(--loomi-density, 1) * 3rem);
    --loomi-control-pad-x: calc(var(--loomi-density, 1) * 1.25rem);
    --loomi-control-font-size: 1.125rem;
    font-size: var(--loomi-control-font-size);
  }
  /* iOS Safari zooms the page when a control under 16px takes focus, so on touch devices
     every size's type gets a floor. \`--loomi-control-touch-font-size\` (default 1rem) moves
     it; like density it is not declared on :host, so a page-level value inherits. */
  @media (pointer: coarse) {
    .size-tiny {
      --loomi-control-font-size: max(var(--loomi-control-touch-font-size, 1rem), 0.75rem);
    }
    .size-small,
    .size-regular {
      --loomi-control-font-size: max(var(--loomi-control-touch-font-size, 1rem), 0.875rem);
    }
    .size-medium {
      --loomi-control-font-size: max(var(--loomi-control-touch-font-size, 1rem), 1rem);
    }
    .size-big {
      --loomi-control-font-size: max(var(--loomi-control-touch-font-size, 1rem), 1.125rem);
    }
  }
`;

/**
 * Shared chrome for field-style components — the border/background/focus/invalid/
 * disabled/minimal-variant treatment that every text-entry field and select-style
 * trigger repeats. Two class hooks, opt-in per package (this is NOT part of
 * \`loomiStyles()\`'s implicit layers):
 *
 * - \`.loomi-field\` — a focus-delegating wrapper around an inner \`<input>\` etc.;
 *   focus states key off \`:focus-within\`.
 * - \`.loomi-trigger\` — a \`<button>\` that IS the control (select, countries,
 *   timezonepicker); focus states key off \`:focus-visible\` so mouse clicks don't
 *   leave a lingering ring.
 *
 * Both hooks understand the shared state classes: an \`.open\` ancestor (or the
 * element itself being \`.open\`) shows the focused chrome while a popup is up,
 * \`.no-focus-ring\` (on the element or an ancestor) suppresses the halo, and
 * \`.variant-minimal\` (on the field, or an ancestor of the trigger) switches to the
 * borderless underline look. \`:host([invalid])\` / \`:host(:is([disabled], :disabled))\` flip the
 * error and muted treatments.
 *
 * Layout (display, gap, padding, cursor) intentionally stays in each component's own
 * stylesheet — later in the cascade, so equal-specificity local rules win.
 */
export const fieldStyles: CSSResultGroup = css`
  .loomi-field,
  .loomi-trigger {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    min-height: var(--loomi-control-height, 2.5rem);
    background: var(--loomi-surface, var(--_loomi-surface-default));
    border: var(--loomi-control-border-width, 2px) solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
    border-radius: var(--loomi-control-radius, var(--_loomi-control-radius-default, 0.5rem));
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }
  /* The border is drawn on ::before so a floating label can sit in a gap cut out of it
     (LoomiNotchController sets the gap); the box keeps its border width and colour, so
     every colour rule still applies, but paints it transparent. */
  .loomi-field,
  .loomi-trigger {
    background-clip: padding-box;
    border-image-source: linear-gradient(transparent, transparent) !important;
    border-image-slice: 1 !important;
  }
  .loomi-field::before,
  .loomi-trigger::before {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--loomi-control-border-width, 2px));
    border-style: inherit;
    border-width: inherit;
    border-color: inherit;
    border-radius: inherit;
    pointer-events: none;
    -webkit-mask:
      linear-gradient(#000 0 0),
      linear-gradient(#000 0 0) var(--_loomi-notch-x, 0px) 0 / var(--_loomi-notch-w, 0px)
        calc(var(--loomi-control-border-width, 2px) + 1px) no-repeat;
    -webkit-mask-composite: xor;
    mask:
      linear-gradient(#000 0 0),
      linear-gradient(#000 0 0) var(--_loomi-notch-x, 0px) 0 / var(--_loomi-notch-w, 0px)
        calc(var(--loomi-control-border-width, 2px) + 1px) no-repeat;
    mask-composite: exclude;
  }
  /* A floating label sits in the gap, so it needs no background to hide the border. */
  .loomi-label {
    background: transparent !important;
    box-shadow: none !important;
  }
  .loomi-field:focus-within,
  .open .loomi-field,
  .loomi-field.open,
  .loomi-trigger:focus-visible,
  .open .loomi-trigger {
    outline: none;
    border-color: var(--loomi-primary-600, var(--_loomi-primary-600-default));
    box-shadow: 0 0 0 3px var(--loomi-focus-ring, var(--_loomi-focus-ring-default, var(--loomi-primary-100, var(--_loomi-primary-100-default))));
  }
  .loomi-field.no-focus-ring:focus-within,
  .no-focus-ring .loomi-field:focus-within,
  .no-focus-ring.open .loomi-field,
  .no-focus-ring .loomi-trigger:focus-visible,
  .no-focus-ring.open .loomi-trigger {
    box-shadow: none;
  }
  :host([invalid]) .loomi-field,
  :host([invalid]) .loomi-trigger {
    border-color: var(--loomi-error-400, var(--_loomi-error-400-default));
  }
  :host([invalid]) .loomi-field:focus-within,
  :host([invalid]) .open .loomi-field,
  :host([invalid]) .loomi-field.open,
  :host([invalid]) .loomi-trigger:focus-visible,
  :host([invalid]) .open .loomi-trigger {
    border-color: var(--loomi-error-500, var(--_loomi-error-500-default));
  }
  :host(:is([disabled], :disabled)) .loomi-field,
  :host(:is([disabled], :disabled)) .loomi-trigger {
    opacity: 0.6;
    cursor: not-allowed;
    background: var(--loomi-surface-muted, var(--_loomi-surface-muted-default));
  }
  .loomi-field.variant-minimal,
  .variant-minimal .loomi-trigger,
  .loomi-trigger.variant-minimal {
    border: 0;
    border-bottom: var(--loomi-control-border-width, 2px) solid var(--loomi-surface-border, var(--_loomi-surface-border-default));
    border-radius: 0;
    background: transparent;
  }
  .loomi-field.variant-minimal:focus-within,
  .open .loomi-field.variant-minimal,
  .loomi-field.variant-minimal.open,
  .variant-minimal .loomi-trigger:focus-visible,
  .variant-minimal.open .loomi-trigger,
  .loomi-trigger.variant-minimal:focus-visible,
  .open .loomi-trigger.variant-minimal {
    box-shadow: none;
    border-bottom-color: var(--loomi-primary-600, var(--_loomi-primary-600-default));
  }
  :host([invalid]) .loomi-field.variant-minimal,
  :host([invalid]) .variant-minimal .loomi-trigger,
  :host([invalid]) .loomi-trigger.variant-minimal {
    border-bottom-color: var(--loomi-error-400, var(--_loomi-error-400-default));
  }
  :host([invalid]) .loomi-field.variant-minimal:focus-within,
  :host([invalid]) .open .loomi-field.variant-minimal,
  :host([invalid]) .loomi-field.variant-minimal.open,
  :host([invalid]) .variant-minimal .loomi-trigger:focus-visible,
  :host([invalid]) .variant-minimal.open .loomi-trigger,
  :host([invalid]) .loomi-trigger.variant-minimal:focus-visible,
  :host([invalid]) .open .loomi-trigger.variant-minimal {
    border-bottom-color: var(--loomi-error-500, var(--_loomi-error-500-default));
  }
  :host(:is([disabled], :disabled)) .loomi-field.variant-minimal,
  :host(:is([disabled], :disabled)) .variant-minimal .loomi-trigger,
  :host(:is([disabled], :disabled)) .loomi-trigger.variant-minimal {
    background: transparent;
  }

  /*
   * Inset labels stay below the control's top edge instead of straddling its border.
   * The extra height and top padding reserve a separate line for the value so the two
   * never overlap, including at the compact size presets. All of it is gated on a
   * non-empty \`label\` (components reflect it to the host), so \`label-position="inside"\`
   * on a control with no label is exactly its size's height.
   */
  :host([label-position="inside"][label]:not([label=""])) .loomi-field,
  :host([label-position="inside"][label]:not([label=""])) .loomi-trigger {
    min-height: calc(var(--loomi-control-height, 2.5rem) + 0.75rem);
  }
  :host([label-position="inside"][label]:not([label=""])) .loomi-label.loomi-label {
    position: absolute;
    inset-inline-start: var(--loomi-control-pad-x, 1rem);
    top: 0.5rem;
    z-index: 1;
    display: block;
    max-width: calc(
      100% - var(--loomi-control-pad-x, 1rem) - var(--loomi-control-pad-x, 1rem)
    );
    margin: 0;
    padding: 0;
    overflow: hidden;
    color: var(--loomi-text-muted, var(--_loomi-text-muted-default));
    background: transparent;
    box-shadow: none;
    font-size: 0.6875rem;
    font-weight: 500;
    line-height: 1;
    text-overflow: ellipsis;
    white-space: nowrap;
    pointer-events: none;
    transform: none;
  }
  /* A label that is a sibling of the box (select-style triggers, the pickers) is
     positioned against the box's outer edge; one inside the box against its padding edge,
     which sits one border width lower. Match the in-box offset. */
  :host([label-position="inside"][label]:not([label=""])) .loomi-trigger ~ .loomi-label.loomi-label,
  :host([label-position="inside"][label]:not([label=""])) .loomi-field ~ .loomi-label.loomi-label {
    top: calc(0.5rem + var(--loomi-control-border-width, 2px));
  }
  :host([label-position="inside"][label]:not([label=""])) .loomi-field > input,
  :host([label-position="inside"][label]:not([label=""])) .loomi-inputwrap > input,
  :host([label-position="inside"][label]:not([label=""])) .loomi-field > textarea,
  :host([label-position="inside"][label]:not([label=""])) .loomi-trigger {
    padding-top: 0.9rem;
  }
  :host([label-position="inside"][label]:not([label=""])) .loomi-field > .loomi-text {
    padding-top: 0.9rem;
  }

  ${fieldTopLabelStyles}
  /* An \`error\` set through LoomiFieldErrorController. Its own rule, so engines without
     :state() drop only this. */
  :host(:state(error)) .loomi-field,
  :host(:state(error)) .loomi-trigger {
    border-color: var(--loomi-error-400, var(--_loomi-error-400-default));
  }
  /* Message under a field: \`error\` (server-supplied) or an inline \`error-message\`. */
  .loomi-field-error {
    margin: 0.35rem 0 0;
    font-size: 0.8rem;
    color: var(--_loomi-dark-text-error, var(--loomi-error-500, var(--_loomi-error-500-default)));
  }
`;

/**
 * The notched floating label every field-style control shares: it sits where the
 * placeholder would, then floats up onto the box's top border (cutting a gap in it) once
 * the control has a value or is open. Used by components whose label is a sibling of the
 * \`.loomi-field\` box inside a \`position: relative\` wrapper; the wrapper takes a
 * \`.float\` class to float it. (\`label-position="inside"\` is handled above and
 * overrides this.)
 *
 * Floats to one border width below the wrapper's outer edge, the same place the in-box
 * labels of input/number/password/textarea land, so a form mixing controls lines up.
 */
export const fieldLabelStyles: CSSResultGroup = css`
  .loomi-label {
    position: absolute;
    inset-inline-start: var(--loomi-control-pad-x);
    top: 50%;
    transform: translateY(-50%);
    transform-origin: left center;
    color: var(--loomi-text-faint, var(--_loomi-text-faint-default));
    font-size: var(--loomi-control-font-size);
    line-height: 1;
    pointer-events: none;
    transition: all 0.15s ease;
    background: var(--loomi-surface, var(--_loomi-surface-default));
    padding: 0;
    margin: 0;
    box-shadow: 0 0 0 0.25rem var(--loomi-surface, var(--_loomi-surface-default));
    max-width: calc(100% - var(--loomi-control-pad-x) - var(--loomi-control-pad-x));
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  :host(:dir(rtl)) .loomi-label {
    transform-origin: right center;
  }
  .float .loomi-label {
    top: var(--loomi-control-border-width, 2px);
    transform: translateY(-50%) scale(0.85);
    color: var(--_loomi-dark-text-primary, var(--loomi-primary-600, var(--_loomi-primary-600-default)));
  }
  :host([invalid]) .float .loomi-label {
    color: var(--_loomi-dark-text-error, var(--loomi-error-500, var(--_loomi-error-500-default)));
  }
  .loomi-req {
    color: var(--_loomi-dark-text-error, var(--loomi-error-500, var(--_loomi-error-500-default)));
    margin-inline-start: 0.15rem;
  }
`;
