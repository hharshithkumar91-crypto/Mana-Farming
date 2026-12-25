export const THEMES = [
  {
    id: "organic-premium",
    name: "Organic Premium (NatureTech)",
    shortName: "NatureTech",
    description: "Deep forest green (#123D2B), warm ivory (#F7F6EF), emerald (#21865A), and harvest gold (#D6A94B).",
    bestFor: "Default Mana Farming identity",
    isDark: false,
    largeControls: false,
    swatches: ["#F7F6EF", "#123D2B", "#D6A94B"],
  },
  {
    id: "dark-agritech",
    name: "Dark AgriTech",
    shortName: "AgriTech",
    description: "Deep charcoal surfaces with crisp emerald highlights for low-glare field and research panels.",
    bestFor: "AI, telemetry, and evening use",
    isDark: true,
    largeControls: false,
    swatches: ["#0D1410", "#10B981", "#18241D"],
  },
  {
    id: "clean-professional",
    name: "Clean Professional",
    shortName: "Clean",
    description: "Crisp white cards, soft sage surfaces, and clear structured tables for daily farm records.",
    bestFor: "Everyday farm management",
    isDark: false,
    largeControls: false,
    swatches: ["#FFFFFF", "#15803D", "#EDF5EF"],
  },
  {
    id: "immersive-agriverse",
    name: "Immersive AgriVerse",
    shortName: "AgriVerse",
    description: "Deep botanical canopy and teal-emerald accents built for maps, anatomy, and exploration.",
    bestFor: "AgriVerse, maps, and 2D/3D study",
    isDark: true,
    largeControls: false,
    swatches: ["#0B171D", "#2DD4BF", "#132933"],
  },
  {
    id: "farmer-easy",
    name: "Farmer Easy Mode",
    shortName: "Easy Mode",
    description: "High contrast, larger tap targets, readable typography, and simplified visual focus.",
    bestFor: "Beginners, elders, and bright sunlight",
    isDark: false,
    largeControls: true,
    swatches: ["#FFFDF7", "#14532D", "#FACC15"],
  },
];

export const DEFAULT_THEME_ID = "organic-premium";
export const THEME_STORAGE_KEY = "mf_theme";

const VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));

/**
 * Normalizes legacy ("light"/"dark") and current theme identifiers safely.
 */
export function normalizeThemeId(rawValue) {
  if (rawValue === "light") return "organic-premium";
  if (rawValue === "dark") return "dark-agritech";
  if (typeof rawValue === "string" && VALID_THEME_IDS.has(rawValue)) return rawValue;
  return null;
}

export function getThemeMeta(themeId) {
  return THEMES.find((t) => t.id === themeId) || THEMES[0];
}
