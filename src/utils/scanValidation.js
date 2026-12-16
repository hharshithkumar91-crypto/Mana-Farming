const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateLeafUpload(file) {
  if (!file) return { ok: false, message: "Choose a crop or leaf photo first." };
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { ok: false, message: "Unsupported file type. Please choose a JPG, PNG, or WebP photograph." };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return { ok: false, message: "Image must be between 1 byte and 8 MB." };
  }
  return { ok: true };
}

/**
 * Checks basic photograph quality metrics sampled from an offscreen canvas before sending to the server.
 */
export function assessImageMetrics({ width, height, meanLuma, stdLuma }) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 160 || height < 160) {
    return { ok: false, message: "Photo resolution is too small (minimum 160x160 pixels). Move closer to the leaf." };
  }
  if (!Number.isFinite(meanLuma) || meanLuma < 18) {
    return { ok: false, message: "Photo appears too dark. Please retake in clear daylight." };
  }
  if (meanLuma > 245) {
    return { ok: false, message: "Photo is washed out by glare. Shade the leaf gently and retake." };
  }
  if (!Number.isFinite(stdLuma) || stdLuma < 8) {
    return { ok: false, message: "Photo looks blank or out of focus. Ensure the leaf surface is sharply visible." };
  }
  return { ok: true };
}

export function isValidatedScanResult(response) {
  const prediction = response?.prediction;
  return (
    response?.validated === true &&
    typeof response?.modelVersion === "string" &&
    response.modelVersion.trim().length > 0 &&
    Boolean(prediction) &&
    typeof prediction.label === "string" &&
    prediction.label.trim().length > 0 &&
    typeof prediction.confidence === "number" &&
    Number.isFinite(prediction.confidence) &&
    prediction.confidence >= 0 &&
    prediction.confidence <= 1
  );
}
