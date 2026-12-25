import { describe, it, expect } from "vitest";
import {
  AGRICULTURAL_WORLDS,
  DEFAULT_MODULE_PREFS,
  loadModulePrefs,
  moveWorldOrder,
  saveModulePrefs,
} from "./modulePrefs.js";

describe("Mana Personalise Module Preferences", () => {
  it("defines five optional agricultural worlds", () => {
    expect(AGRICULTURAL_WORLDS).toHaveLength(5);
    expect(AGRICULTURAL_WORLDS.find((w) => w.id === "discovery")?.core).toBe(true);
  });

  it("saves layout style, reorders worlds cleanly, and keeps core discovery enabled", () => {
    const reordered = moveWorldOrder(DEFAULT_MODULE_PREFS.worldOrder, "smartFarm", "up");
    expect(reordered[1]).toBe("smartFarm");

    const saved = saveModulePrefs({
      layoutStyle: "advanced",
      enabledWorlds: {
        discovery: false,
        intelligence: true,
        smartFarm: false,
        marketplace: true,
        researchAcademy: true,
      },
      worldOrder: reordered,
    });
    expect(saved.layoutStyle).toBe("advanced");
    expect(saved.enabledWorlds.discovery).toBe(true);
    expect(saved.enabledWorlds.smartFarm).toBe(false);
    expect(saved.worldOrder[1]).toBe("smartFarm");
    expect(loadModulePrefs().layoutStyle).toBe("advanced");
  });
});
