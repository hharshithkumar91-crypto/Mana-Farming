const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateLeafUpload(file) {
  if (!file) return { ok: false, message: "Choose an image first." };
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { ok: false, message: "Unsupported image type. Please choose a JPG, PNG or WebP photo." };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return { ok: false, message: "Image must be larger than 0 bytes and no bigger than 8 MB." };
  }
  return { ok: true };
}

export function isValidatedScanResult(response) {
  const prediction = response?.prediction;
  return response?.validated === true
    && typeof response?.modelVersion === "string"
    && response.modelVersion.trim().length > 0
    && prediction
    && typeof prediction.label === "string"
    && prediction.label.trim().length > 0
    && typeof prediction.confidence === "number"
    && Number.isFinite(prediction.confidence)
    && prediction.confidence >= 0
    && prediction.confidence <= 1;
}
