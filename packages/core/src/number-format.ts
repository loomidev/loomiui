import { isServer } from "lit";
import { getLoomiLocale } from "./i18n.js";

const DEFAULT_NUMBER_FORMAT: Intl.NumberFormatOptions = { maximumFractionDigits: 1 };
const formatters = new Map<string, Intl.NumberFormat>();

/**
 * Formats a number for display: in `locale`, else the page's `lang`, else the LoomiUI locale.
 * `format` takes `Intl.NumberFormat` options and defaults to at most one decimal.
 */
export function loomiFormatNumber(
  value: number,
  format?: Intl.NumberFormatOptions | null,
  locale?: string,
): string {
  const pageLocale = isServer ? "" : document.documentElement.lang;
  const tag = (locale || pageLocale || getLoomiLocale()).replace("_", "-");
  const key = `${tag}|${format ? JSON.stringify(format) : ""}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    try {
      formatter = new Intl.NumberFormat(tag || undefined, format ?? DEFAULT_NUMBER_FORMAT);
    } catch {
      // A malformed locale tag or option shouldn't take the whole component down.
      formatter = new Intl.NumberFormat(undefined, DEFAULT_NUMBER_FORMAT);
    }
    formatters.set(key, formatter);
  }
  return formatter.format(value);
}

/** Reads `Intl.NumberFormat` options from a JSON attribute. Anything malformed is ignored. */
export const numberFormatAttribute = {
  fromAttribute(value: string | null): Intl.NumberFormatOptions | null {
    if (!value) return null;
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Intl.NumberFormatOptions)
        : null;
    } catch {
      return null;
    }
  },
  toAttribute(value: Intl.NumberFormatOptions | null): string | null {
    return value ? JSON.stringify(value) : null;
  },
};
