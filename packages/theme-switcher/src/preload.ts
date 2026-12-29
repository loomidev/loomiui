/** The localStorage key the saved theme is kept under. Stable: safe to read or write yourself. */
export const LOOMI_THEME_STORAGE_KEY = "loomi-theme";

/**
 * A classic script that applies the saved theme before first paint: it sets the `dark`
 * class on `<html>` from `localStorage["loomi-theme"]` (`light`, `dark` or `system`), and
 * from `prefers-color-scheme` when the setting is `system` or missing. Inline it in a
 * `<script>` in `<head>`, or load the same code from `@loomidev/theme-switcher/preload.js`.
 */
export const themePreloadScript =
  '(function(){try{var t=localStorage.getItem("loomi-theme")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})();';
