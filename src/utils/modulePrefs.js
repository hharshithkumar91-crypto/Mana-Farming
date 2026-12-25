export const AGRICULTURAL_WORLDS = [
  {
    id: "discovery",
    name: "Mana Discover",
    desc: "Crop Universe, India Explorer, calendars & regional guides",
    path: "/research",
    core: true,
  },
  {
    id: "intelligence",
    name: "Mana Plant Intelligence",
    desc: "Mana Plant Scanner, Mana AI & validated image checks",
    path: "/scan",
  },
  {
    id: "smartFarm",
    name: "Mana Smart Farm",
    desc: "Digital Farm Twin, Farm Journal, Water & ESP32 sensors",
    path: "/farm",
  },
  {
    id: "marketplace",
    name: "Mana Marketplace",
    desc: "Product discovery, Buyer Demand Board & Crop Passport",
    path: "/market",
  },
  {
    id: "researchAcademy",
    name: "Mana Academy & Research",
    desc: "Mana Academy, Plant Science 360 & Student Collaboration",
    path: "/academy",
  },
];

const VALID_WORLD_IDS = AGRICULTURAL_WORLDS.map((w) => w.id);

export const DEFAULT_MODULE_PREFS = {
  layoutStyle: "simple", // simple | advanced
  enabledWorlds: {
    discovery: true,
    intelligence: true,
    smartFarm: true,
    marketplace: true,
    researchAcademy: true,
  },
  worldOrder: [...VALID_WORLD_IDS],
};

const STORAGE_KEY = "mf_module_prefs";
let memoryFallback = DEFAULT_MODULE_PREFS;

export function normalizeModulePrefs(raw) {
  if (!raw || typeof raw !== "object") return DEFAULT_MODULE_PREFS;
  const rawOrder = Array.isArray(raw.worldOrder)
    ? raw.worldOrder.filter((id) => VALID_WORLD_IDS.includes(id))
    : VALID_WORLD_IDS;
  const worldOrder = [...new Set([...rawOrder, ...VALID_WORLD_IDS])];

  return {
    layoutStyle: raw.layoutStyle === "advanced" ? "advanced" : "simple",
    enabledWorlds: {
      discovery: true, // Core discovery remains available
      intelligence: raw.enabledWorlds?.intelligence !== false,
      smartFarm: raw.enabledWorlds?.smartFarm !== false,
      marketplace: raw.enabledWorlds?.marketplace !== false,
      researchAcademy: raw.enabledWorlds?.researchAcademy !== false,
    },
    worldOrder,
  };
}

export function loadModulePrefs() {
  try {
    if (typeof localStorage === "undefined") return memoryFallback;
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return normalizeModulePrefs(raw);
  } catch {
    return memoryFallback;
  }
}

export function saveModulePrefs(prefs) {
  const safe = normalizeModulePrefs(prefs);
  memoryFallback = safe;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    }
  } catch {
    // Ignore storage quota errors safely
  }
  return safe;
}

export function moveWorldOrder(order, worldId, direction) {
  const list = [...order];
  const idx = list.indexOf(worldId);
  if (idx === -1) return list;
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= list.length) return list;
  [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
  return list;
}
