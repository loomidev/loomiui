export type FilterBuilderFieldType = "text" | "number" | "date" | "boolean" | "select";

export type FilterBuilderOperator =
  | "contains"
  | "equals"
  | "notEquals"
  | "startsWith"
  | "endsWith"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "before"
  | "after"
  | "between"
  | "in"
  | "notIn"
  | "isTrue"
  | "isFalse";

export type FilterBuilderLogic = "and" | "or";

export interface FilterBuilderOption {
  label: string;
  value: string;
}

export interface FilterBuilderField {
  key: string;
  label: string;
  type: FilterBuilderFieldType;
  operators?: FilterBuilderOperator[];
  options?: FilterBuilderOption[];
  placeholder?: string;
  /** Lowest value the inputs accept: a number, or an ISO date (`YYYY-MM-DD`) for `date` fields. */
  min?: number | string;
  /** Highest value the inputs accept. */
  max?: number | string;
  /** Allow at most one rule for this field. */
  single?: boolean;
}

/**
 * A single value, or a list: `[min, max]` for `between`, the chosen option values for `in`
 * and `notIn`. An end of a range left empty is `""`.
 */
export type FilterBuilderRuleValue = string | number | boolean | (string | number)[];

export interface FilterBuilderRule {
  id: string;
  field: string;
  operator: FilterBuilderOperator;
  value: FilterBuilderRuleValue;
}

export interface FilterBuilderValue {
  logic: FilterBuilderLogic;
  rules: FilterBuilderRule[];
}

export interface FilterBuilderChangeDetail {
  value: FilterBuilderValue;
}

export interface FilterBuilderApplyDetail {
  value: FilterBuilderValue;
}
