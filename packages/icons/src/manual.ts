// `@loomidev/icons/manual` — the same API as `@loomidev/icons` without the lazy Heroicons
// registry: no list of shipped names, no loader table, no per-icon chunks. Only icons the
// app hands over (provideLoomiIcons / registerLoomiIcon) and each component's own built-in
// icons render; any other name renders nothing.
//
// Components import `@loomidev/icons` themselves, so an app opts out by resolving that
// specifier to this file: the `loomi-manual-icons` export condition, or a bundler alias.
import {
  isLoomiIconAvailable,
  registeredLoomiIconNames,
  type LoomiIconVariant,
} from "./heroicons.js";

export * from "./heroicons.js";
export * from "./directive.js";
export * from "./disk-icons.js";

/** Whether `name` was registered or provided. Shipped Heroicons aren't known to this entry. */
export function hasLoomiIcon(name: string, variant: LoomiIconVariant = "outline"): boolean {
  return (
    isLoomiIconAvailable(name, variant) ||
    (variant === "solid" && isLoomiIconAvailable(name, "outline"))
  );
}

/** Names registered or provided for a variant. */
export function loomiIconNames(variant: LoomiIconVariant = "outline"): string[] {
  return registeredLoomiIconNames(variant).sort();
}
