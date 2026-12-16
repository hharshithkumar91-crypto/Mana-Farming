import { describe, expect, it } from "vitest";
import { assessImageMetrics, isValidatedScanResult, validateLeafUpload } from "./scanValidation.js";

describe("crop image upload validation", () => {
  it("accepts supported image types within the size limit", () => {
    expect(validateLeafUpload({ type: "image/jpeg", size: 2048 })).toEqual({ ok: true });
  });

  it("rejects unsupported formats and invalid sizes", () => {
    expect(validateLeafUpload({ type: "application/zip", size: 1024 }).ok).toBe(false);
    expect(validateLeafUpload({ type: "image/png", size: 0 }).ok).toBe(false);
    expect(validateLeafUpload({ type: "image/png", size: 9 * 1024 * 1024 }).ok).toBe(false);
  });

  it("rejects dark, glared, flat, or low-resolution photographs", () => {
    expect(assessImageMetrics({ width: 100, height: 100, meanLuma: 120, stdLuma: 35 }).ok).toBe(false);
    expect(assessImageMetrics({ width: 640, height: 480, meanLuma: 10, stdLuma: 20 }).ok).toBe(false);
    expect(assessImageMetrics({ width: 640, height: 480, meanLuma: 250, stdLuma: 20 }).ok).toBe(false);
    expect(assessImageMetrics({ width: 640, height: 480, meanLuma: 120, stdLuma: 2 }).ok).toBe(false);
    expect(assessImageMetrics({ width: 640, height: 480, meanLuma: 128, stdLuma: 38 })).toEqual({ ok: true });
  });
});

describe("validated crop scan response contract", () => {
  it("accepts explicit versioned and validated model outputs", () => {
    expect(
      isValidatedScanResult({
        validated: true,
        modelVersion: "crop.kindwise.com-v1",
        prediction: { label: "Early Blight", confidence: 0.84 },
      })
    ).toBe(true);
  });

  it("rejects unvalidated or malformed responses", () => {
    expect(isValidatedScanResult({ prediction: { label: "Leaf blight", confidence: 0.9 } })).toBe(false);
    expect(
      isValidatedScanResult({
        validated: true,
        modelVersion: "v1",
        prediction: { label: "Leaf blight", confidence: 95 },
      })
    ).toBe(false);
  });
});
