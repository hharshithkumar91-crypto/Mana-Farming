import { describe, it, expect } from "vitest";
import { PLANT_PARTS, buildRotationSequence, simulateScenario } from "./agriverseData.js";

describe("Mana AgriVerse Plant Science & Simulator", () => {
  it("includes all six interactive plant and soil anatomy layers", () => {
    const ids = PLANT_PARTS.map((p) => p.id);
    expect(ids).toEqual(["flower", "fruit", "leaves", "stem", "roots", "soil_horizon"]);
  });

  it("shows lower water demand for drip irrigation than flood baseline", () => {
    const flood = simulateScenario({
      cropId: "chilli",
      irrigationMethod: "flood",
      rainfallAssumption: "normal",
      sowingTiming: "timely",
    });
    const drip = simulateScenario({
      cropId: "chilli",
      irrigationMethod: "drip",
      rainfallAssumption: "normal",
      sowingTiming: "timely",
    });
    expect(drip.estimatedWaterRequirementMm).toBeLessThan(flood.estimatedWaterRequirementMm);
  });

  it("flags very high moisture risk for rainfed paddy under deficit rainfall", () => {
    const result = simulateScenario({
      cropId: "paddy",
      irrigationMethod: "rainfed",
      rainfallAssumption: "deficit",
      sowingTiming: "delayed",
    });
    expect(result.moistureRisk).toBe("Very High");
  });

  it("builds a 3-season legume-inclusive crop rotation sequence", () => {
    const plan = buildRotationSequence("paddy");
    expect(plan.steps).toHaveLength(3);
    expect(plan.steps[1].crop).toContain("Gram");
  });
});
