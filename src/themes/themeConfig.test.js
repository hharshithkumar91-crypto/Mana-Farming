import { describe, it, expect } from "vitest";
import { THEMES, normalizeThemeId, getThemeMeta } from "./themeConfig.js";

describe("Mana Farming 5-Theme System", () => {
  it("exposes all five distinct themes", () => {
    expect(THEMES.map((t) => t.id)).toEqual([
      "organic-premium",
      "dark-agritech",
      "clean-professional",
      "immersive-agriverse",
      "farmer-easy",
    ]);
  });

  it("maps legacy light/dark values cleanly and rejects unknown strings", () => {
    expect(normalizeThemeId("light")).toBe("organic-premium");
    expect(normalizeThemeId("dark")).toBe("dark-agritech");
    expect(normalizeThemeId("farmer-easy")).toBe("farmer-easy");
    expect(normalizeThemeId("unknown-theme")).toBeNull();
  });

  it("flags Farmer Easy Mode for enlarged accessible controls", () => {
    expect(getThemeMeta("farmer-easy").largeControls).toBe(true);
    expect(getThemeMeta("dark-agritech").isDark).toBe(true);
    expect(getThemeMeta("organic-premium").isDark).toBe(false);
  });
});
