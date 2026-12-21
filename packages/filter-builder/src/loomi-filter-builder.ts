import { css, html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import {
  LoomiElement,
  loomiDefaultText,
  loomiStyles,
  loomiT,
  booleanAttribute,
} from "@loomidev/core";
import "@loomidev/select/loomi-select.js";
import type {
  FilterBuilderApplyDetail,
  FilterBuilderChangeDetail,
  FilterBuilderField,
  FilterBuilderFieldType,
  FilterBuilderLogic,
  FilterBuilderOperator,
  FilterBuilderRule,
  FilterBuilderRuleValue,
  FilterBuilderValue,
} from "./types.js";

// Defaults are translated when left untouched, and used verbatim once a consumer sets
// their own — see loomiDefaultText.
const DEFAULT_TITLE = "Filters";
const DEFAULT_ADD_LABEL = "Add filter";
const DEFAULT_APPLY_LABEL = "Apply filters";
const DEFAULT_EMPTY_LABEL = "No filters added";

const OPERATORS_BY_TYPE: Record<FilterBuilderFieldType, FilterBuilderOperator[]> = {
  text: ["contains", "equals", "notEquals", "startsWith", "endsWith"],
  number: ["equals", "notEquals", "gt", "gte", "lt", "lte", "between"],
  date: ["equals", "before", "after", "between"],
  boolean: ["isTrue", "isFalse"],
  select: ["equals", "notEquals", "in", "notIn"],
};

/** A rule value as a list, for the operators that hold several. */
function asList(value: unknown): (string | number)[] {
  if (Array.isArray(value)) return value;
  return typeof value === "number" || (typeof value === "string" && value !== "") ? [value] : [];
}

function currentOr(value: unknown, fallback: string): string | number {
  return typeof value === "number" || typeof value === "string" ? value : fallback;
}

function createRuleId() {
  return `rule-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * `<loomi-filter-builder>` — a rule builder for composing and applying filters.
 *
 * @fires loomi-filter-change - `detail: { value }` whenever a rule is added, edited, or removed.
 * @fires loomi-filter-apply - `detail: { value }` when the filters are applied.
 */
@customElement("loomi-filter-builder")
export class LoomiFilterBuilder extends LoomiElement {
  static properties = {
    ...LoomiElement.properties,
    fields: { attribute: false },
    rules: { attribute: false },
    logic: { reflect: true },
    title: {},
    addLabel: { attribute: "add-label" },
    applyLabel: { attribute: "apply-label" },
    emptyLabel: { attribute: "empty-label" },
    showApply: { attribute: "show-apply", converter: booleanAttribute, reflect: true },
    locale: {},
  };

  static override styles = loomiStyles(css`
    :host {
      --loomi-filter-border: var(--loomi-surface-border, var(--_loomi-surface-border-default, #d9dee3));
      --loomi-filter-muted: var(--loomi-text-muted, var(--_loomi-text-muted-default, #62717d));
      --loomi-filter-surface: var(--loomi-surface, var(--_loomi-surface-default));
      --loomi-filter-surface-muted: var(--loomi-surface-muted, var(--_loomi-surface-muted-default, #f6f8fa));
      --loomi-filter-surface-hover: var(--loomi-surface-hover, var(--_loomi-surface-hover-default, #f9fbfc));
      --loomi-filter-text: var(--loomi-text, var(--_loomi-text-default, #172026));
      --loomi-filter-text-secondary: var(--loomi-text-secondary, var(--_loomi-text-secondary-default, #33424f));
      --loomi-filter-accent: var(--loomi-primary-600, var(--_loomi-primary-600-default, #2563eb));
      --loomi-filter-accent-soft: var(--_loomi-dark-selected, var(--loomi-primary-50, var(--_loomi-primary-50-default, #eff6ff)));
      display: block;
      color: var(--loomi-filter-text);
      font-family: Inter, ui-sans-serif, system-ui, sans-serif;
    }

    .shell {
      display: grid;
      gap: 12px;
      border: 1px solid var(--loomi-filter-border);
      border-radius: 8px;
      background: var(--loomi-filter-surface);
      padding: 12px;
    }

    .header,
    .footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .title {
      margin: 0;
      color: var(--loomi-filter-text-secondary);
      font-size: 14px;
      font-weight: 700;
    }

    .logic {
      display: inline-flex;
      border: 1px solid var(--loomi-filter-border);
      border-radius: 6px;
      overflow: hidden;
    }

    .logic button,
    .command {
      min-height: 34px;
      border: 0;
      background: var(--loomi-filter-surface);
      color: inherit;
      padding: 0 10px;
      font: inherit;
      cursor: pointer;
    }

    .logic button[aria-pressed="true"] {
      background: var(--loomi-filter-accent-soft);
      color: var(--_loomi-dark-text-primary, var(--loomi-filter-accent));
      font-weight: 700;
    }

    .rules {
      display: grid;
      gap: 8px;
    }

    .rule {
      display: grid;
      grid-template-columns: minmax(140px, 1fr) minmax(160px, 1fr) minmax(140px, 1fr) auto;
      gap: 8px;
      align-items: center;
      border: 1px solid var(--loomi-filter-border);
      border-radius: 8px;
      background: var(--loomi-filter-surface-muted);
      padding: 8px;
    }

    select,
    input {
      min-height: 36px;
      min-width: 0;
      border: 1px solid var(--loomi-filter-border);
      border-radius: 6px;
      background: var(--loomi-filter-surface);
      color: inherit;
      padding: 0 10px;
      font: inherit;
    }

    /* iOS Safari zooms on focus below 16px; floor the type on touch devices. */
    @media (pointer: coarse) {
      select,
      input {
        font-size: max(var(--loomi-control-touch-font-size, 1rem), 1em);
      }
    }

    loomi-select {
      --loomi-field-spacing: 0;
    }

    .range {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      gap: 6px;
      align-items: center;
    }

    .range-separator {
      color: var(--loomi-filter-muted);
      font-size: 13px;
    }

    .command:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }

    select:focus,
    input:focus {
      border-color: var(--loomi-filter-accent);
      outline: none;
      box-shadow: 0 0 0 3px var(--loomi-filter-accent-soft);
    }

    .remove {
      width: 36px;
      min-height: 36px;
      border: 1px solid var(--loomi-filter-border);
      border-radius: 6px;
      background: var(--loomi-filter-surface);
      color: var(--loomi-filter-muted);
      font: inherit;
      cursor: pointer;
    }

    .remove:hover,
    .command:hover {
      background: var(--loomi-filter-surface-hover);
    }

    .empty {
      border: 1px dashed var(--loomi-filter-border);
      border-radius: 8px;
      color: var(--loomi-filter-muted);
      padding: 18px;
      text-align: center;
    }

    .apply {
      border-radius: 6px;
      background: var(--loomi-filter-accent);
      color: var(--loomi-text-on-primary, var(--_loomi-text-on-primary-default, var(--loomi-white)));
      font-weight: 700;
    }

    @media (max-width: 720px) {
      .rule {
        grid-template-columns: 1fr;
      }

      .remove {
        width: 100%;
      }
    }
  `);

  fields: FilterBuilderField[] = [];
  rules: FilterBuilderRule[] = [];
  logic: FilterBuilderLogic = "and";
  title: string = DEFAULT_TITLE;
  addLabel: string = DEFAULT_ADD_LABEL;
  applyLabel: string = DEFAULT_APPLY_LABEL;
  emptyLabel: string = DEFAULT_EMPTY_LABEL;
  locale = "";
  showApply = true;

  render() {
    return html`
      <section class="shell">
        <div class="header">
          <h2 class="title">${loomiDefaultText(this.title, DEFAULT_TITLE, "filterBuilder.title", this.locale)}</h2>
          <div class="logic" aria-label=${loomiT("filterBuilder.logic", {}, this.locale)}>
            ${this.renderLogicButton("and", this.t("and"))}
            ${this.renderLogicButton("or", this.t("or"))}
          </div>
        </div>
        <div class="rules">
          ${
            this.rules.length === 0
              ? html`<div class="empty">${loomiDefaultText(this.emptyLabel, DEFAULT_EMPTY_LABEL, "filterBuilder.empty", this.locale)}</div>`
              : this.rules.map((rule) => this.renderRule(rule))
          }
        </div>
        <footer class="footer">
          <button class="command" type="button" ?disabled=${this.fields.length > 0 && !this.availableFields().length} @click=${this.addRule}>${loomiDefaultText(this.addLabel, DEFAULT_ADD_LABEL, "filterBuilder.add", this.locale)}</button>
          ${
            this.showApply
              ? html`<button class="command apply" type="button" @click=${this.applyFilters}>${loomiDefaultText(this.applyLabel, DEFAULT_APPLY_LABEL, "filterBuilder.apply", this.locale)}</button>`
              : nothing
          }
        </footer>
      </section>
    `;
  }

  private renderLogicButton(logic: FilterBuilderLogic, label: string) {
    return html`
      <button
        type="button"
        aria-pressed=${this.logic === logic ? "true" : "false"}
        @click=${() => this.updateLogic(logic)}
      >
        ${label}
      </button>
    `;
  }

  private t(key: string): string {
    return loomiT(`filterBuilder.${key}`, {}, this.locale);
  }

  /** Whether a rule may use `field`: `single` fields take one rule, this one included. */
  private isFieldAvailable(field: FilterBuilderField, ruleId?: string): boolean {
    return (
      !field.single || !this.rules.some((rule) => rule.field === field.key && rule.id !== ruleId)
    );
  }

  private availableFields(): FilterBuilderField[] {
    return this.fields.filter((field) => this.isFieldAvailable(field));
  }

  private renderRule(rule: FilterBuilderRule) {
    const field = this.getField(rule.field);
    const operators = this.getOperators(field);
    const valueHidden = rule.operator === "isTrue" || rule.operator === "isFalse";

    return html`
      <div class="rule">
        <select aria-label=${loomiT("filterBuilder.field", {}, this.locale)} @change=${(event: Event) => this.updateRuleField(rule.id, event)}>
          ${this.fields.map(
            (fieldOption) =>
              html`<option
                value=${fieldOption.key}
                .selected=${fieldOption.key === rule.field}
                ?disabled=${!this.isFieldAvailable(fieldOption, rule.id)}
              >${fieldOption.label}</option>`,
          )}
        </select>
        <select aria-label=${loomiT("filterBuilder.operator", {}, this.locale)} @change=${(event: Event) => this.updateRuleOperator(rule.id, event)}>
          ${operators.map((operator) => html`<option value=${operator} .selected=${operator === rule.operator}>${this.t(`operators.${operator}`)}</option>`)}
        </select>
        ${valueHidden ? html`<span></span>` : this.renderValueInput(rule, field)}
        <button class="remove" type="button" aria-label=${loomiT("filterBuilder.remove", {}, this.locale)} @click=${() => this.removeRule(rule.id)}>
          X
        </button>
      </div>
    `;
  }

  private renderValueInput(rule: FilterBuilderRule, field: FilterBuilderField | undefined) {
    if (rule.operator === "in" || rule.operator === "notIn") {
      return html`
        <loomi-select
          multiple
          aria-label=${this.t("value")}
          .locale=${this.locale}
          .data=${field?.options ?? []}
          .selectedValue=${asList(rule.value).join(",")}
          @loomi-select=${(event: Event) => this.updateRuleSelection(rule.id, event)}
        ></loomi-select>
      `;
    }

    if (field?.type === "select") {
      return html`
        <select aria-label=${loomiT("filterBuilder.value", {}, this.locale)} @change=${(event: Event) => this.updateRuleValue(rule.id, event)}>
          ${(field.options ?? []).map((option) => html`<option value=${option.value} .selected=${option.value === String(rule.value)}>${option.label}</option>`)}
        </select>
      `;
    }

    const inputType =
      field?.type === "number" ? "number" : field?.type === "date" ? "date" : "text";

    if (rule.operator === "between") {
      const [from = "", to = ""] = asList(rule.value);
      return html`
        <span class="range">
          <input
            aria-label=${this.t("minimum")}
            type=${inputType}
            min=${field?.min ?? nothing}
            max=${field?.max ?? nothing}
            .value=${String(from)}
            @input=${(event: Event) => this.updateRuleRange(rule.id, 0, event)}
          />
          <span class="range-separator" aria-hidden="true">${this.t("rangeSeparator")}</span>
          <input
            aria-label=${this.t("maximum")}
            type=${inputType}
            min=${field?.min ?? nothing}
            max=${field?.max ?? nothing}
            .value=${String(to)}
            @input=${(event: Event) => this.updateRuleRange(rule.id, 1, event)}
          />
        </span>
      `;
    }

    return html`
      <input
        min=${field?.min ?? nothing}
        max=${field?.max ?? nothing}
        aria-label=${loomiT("filterBuilder.value", {}, this.locale)}
        type=${inputType}
        placeholder=${field?.placeholder ?? this.t("valuePlaceholder")}
        .value=${String(rule.value ?? "")}
        @input=${(event: Event) => this.updateRuleValue(rule.id, event)}
      />
    `;
  }

  private addRule = () => {
    const firstField = this.availableFields()[0];
    if (!firstField) {
      return;
    }

    const operator = this.getOperators(firstField)[0] ?? "equals";
    this.rules = [
      ...this.rules,
      {
        id: createRuleId(),
        field: firstField.key,
        operator,
        value: this.defaultValueForField(firstField, operator),
      },
    ];
    this.dispatchChange();
  };

  private removeRule(id: string) {
    this.rules = this.rules.filter((rule) => rule.id !== id);
    this.dispatchChange();
  }

  private updateLogic(logic: FilterBuilderLogic) {
    this.logic = logic;
    this.dispatchChange();
  }

  private updateRuleField(id: string, event: Event) {
    const fieldKey = (event.target as HTMLSelectElement).value;
    const field = this.getField(fieldKey);
    if (!field) {
      return;
    }

    const operator = this.getOperators(field)[0] ?? "equals";
    this.rules = this.rules.map((rule) =>
      rule.id === id
        ? { ...rule, field: field.key, operator, value: this.defaultValueForField(field, operator) }
        : rule,
    );
    this.dispatchChange();
  }

  private updateRuleOperator(id: string, event: Event) {
    const operator = (event.target as HTMLSelectElement).value as FilterBuilderOperator;

    this.rules = this.rules.map((rule) => {
      if (rule.id !== id) {
        return rule;
      }

      const field = this.getField(rule.field);
      return { ...rule, operator, value: this.defaultValueForField(field, operator, rule.value) };
    });
    this.dispatchChange();
  }

  private updateRuleValue(id: string, event: Event) {
    const target = event.target as HTMLInputElement | HTMLSelectElement;

    this.rules = this.rules.map((rule) => {
      if (rule.id !== id) {
        return rule;
      }

      const field = this.getField(rule.field);
      const value = field?.type === "number" ? Number(target.value) : target.value;
      return { ...rule, value };
    });
    this.dispatchChange();
  }

  private setRuleValue(id: string, value: FilterBuilderRuleValue): void {
    this.rules = this.rules.map((rule) => (rule.id === id ? { ...rule, value } : rule));
    this.dispatchChange();
  }

  private updateRuleRange(id: string, end: 0 | 1, event: Event): void {
    const rule = this.rules.find((entry) => entry.id === id);
    if (!rule) return;
    const raw = (event.target as HTMLInputElement).value;
    const [from = "", to = ""] = asList(rule.value);
    const range: (string | number)[] = [from, to];
    // An emptied number input stays empty rather than becoming 0.
    range[end] = raw !== "" && this.getField(rule.field)?.type === "number" ? Number(raw) : raw;
    this.setRuleValue(id, range);
  }

  private updateRuleSelection(id: string, event: Event): void {
    event.stopPropagation();
    const { values } = (event as CustomEvent<{ values: string[] }>).detail;
    this.setRuleValue(id, values);
  }

  private applyFilters = () => {
    this.dispatchEvent(
      new CustomEvent<FilterBuilderApplyDetail>("loomi-filter-apply", {
        bubbles: true,
        composed: true,
        detail: { value: this.getValue() },
      }),
    );
  };

  private dispatchChange() {
    this.dispatchEvent(
      new CustomEvent<FilterBuilderChangeDetail>("loomi-filter-change", {
        bubbles: true,
        composed: true,
        detail: { value: this.getValue() },
      }),
    );
  }

  private getValue(): FilterBuilderValue {
    return {
      logic: this.logic,
      rules: this.rules,
    };
  }

  private getField(key: string) {
    return this.fields.find((field) => field.key === key);
  }

  private getOperators(field: FilterBuilderField | undefined) {
    if (!field) {
      return OPERATORS_BY_TYPE.text;
    }

    return field.operators ?? OPERATORS_BY_TYPE[field.type];
  }

  private defaultValueForField(
    field: FilterBuilderField | undefined,
    operator: FilterBuilderOperator,
    currentValue: unknown = "",
  ): FilterBuilderRuleValue {
    if (operator === "isTrue") {
      return true;
    }

    if (operator === "isFalse") {
      return false;
    }

    if (operator === "in" || operator === "notIn") {
      const known = new Set(field?.options?.map((option) => option.value));
      return asList(currentValue).filter((value) => known.has(String(value)));
    }

    if (operator === "between") {
      if (Array.isArray(currentValue)) return currentValue;
      return [field?.min ?? currentOr(currentValue, ""), field?.max ?? ""];
    }

    // Coming back from a list operator, keep its first value.
    if (Array.isArray(currentValue)) currentValue = currentValue[0];

    if (field?.type === "number") {
      return typeof currentValue === "number" ? currentValue : Number(field.min ?? 0);
    }

    if (field?.type === "select") {
      return (
        field.options?.find((option) => option.value === currentValue)?.value ??
        field.options?.[0]?.value ??
        ""
      );
    }

    return typeof currentValue === "string" ? currentValue : "";
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-filter-builder": LoomiFilterBuilder;
  }

  interface HTMLElementEventMap {
    "loomi-filter-apply": CustomEvent<FilterBuilderApplyDetail>;
    "loomi-filter-change": CustomEvent<FilterBuilderChangeDetail>;
  }
}
