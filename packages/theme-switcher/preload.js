/* @loomidev/theme-switcher preload: a classic script for <head> that applies the saved theme before first paint. Kept in step with themePreloadScript. */
(function () {
  try {
    var t = localStorage.getItem("loomi-theme") || "system";
    var d = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", d);
  } catch (e) {}
})();
