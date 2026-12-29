import { expect } from "@open-wc/testing";
import { themePreloadScript, LOOMI_THEME_STORAGE_KEY } from "../dist/index.js";

describe("theme preload script", () => {
  afterEach(() => {
    localStorage.removeItem(LOOMI_THEME_STORAGE_KEY);
    document.documentElement.classList.remove("dark");
  });

  it("ships preload.js that applies the saved theme the same way", async () => {
    const file = await (await fetch(new URL("../preload.js", import.meta.url))).text();
    localStorage.setItem("loomi-theme", "dark");
    new Function(file)();
    expect(document.documentElement.classList.contains("dark")).to.be.true;
  });

  it("applies the saved theme", () => {
    expect(LOOMI_THEME_STORAGE_KEY).to.equal("loomi-theme");
    localStorage.setItem("loomi-theme", "dark");
    new Function(themePreloadScript)();
    expect(document.documentElement.classList.contains("dark")).to.be.true;
    localStorage.setItem("loomi-theme", "light");
    new Function(themePreloadScript)();
    expect(document.documentElement.classList.contains("dark")).to.be.false;
  });
});
