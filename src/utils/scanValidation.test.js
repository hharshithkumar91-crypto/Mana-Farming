import { describe, expect, it } from "vitest";
import { isValidatedScanResult, validateLeafUpload } from "./scanValidation.js";

describe("crop image upload validation", () => {
  it("accepts supported image types within the size limit", () => {
    expect(validateLeafUpload({ type: "image/jpeg", size: 1024 })).toEqual({ ok: true });
  });
  it("rejects non-image and unsupported formats", () => {
    expect(validateLeafUpload({ type: "application/zip", size: 1024 }).ok).toBe(false);
  });
  it("rejects empty and oversized files", () => {
    expect(validateLeafUpload({ type: "image/png", size: 0 }).ok).toBe(false);
    expect(validateLeafUpload({ type: "image/png", size: 9 * 1024 * 1024 }).ok).toBe(false);
  });
});

describe("validated crop scan response contract", () => {
  it("accepts only explicit versioned, validated model responses", () => {
    expect(isValidatedScanResult({
      validated: true,
      modelVersion: "cropnet-1.0",
      prediction: { label: "Possible leaf spot", confidence: 0.82 },
    })).toBe(true);
  });
  it("rejects unvalidated or malformed responses", () => {
    expect(isValidatedScanResult({ prediction: { label: "Leaf blight", confidence: 0.9 } })).toBe(false);
    expect(isValidatedScanResult({
      validated: true, modelVersion: "v1", prediction: { label: "Leaf blight", confidence: 120 },
    })).toBe(false);
  });
});
