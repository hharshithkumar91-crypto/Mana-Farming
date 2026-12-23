import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { assessImageMetrics, isValidatedScanResult, validateLeafUpload } from "../utils/scanValidation.js";

/** Samples brightness and contrast variance in-browser so blurry/dark/blank files fail fast before upload. */
function measureLeafImage(objectUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = 96;
        const h = 96;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const pixels = ctx.getImageData(0, 0, w, h).data;
        let sum = 0;
        let sumSq = 0;
        const count = w * h;
        for (let i = 0; i < pixels.length; i += 4) {
          const luma = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
          sum += luma;
          sumSq += luma * luma;
        }
        const meanLuma = sum / count;
        const variance = Math.max(0, sumSq / count - meanLuma * meanLuma);
        resolve(
          assessImageMetrics({
            width: img.naturalWidth,
            height: img.naturalHeight,
            meanLuma,
            stdLuma: Math.sqrt(variance),
          })
        );
      } catch {
        resolve({ ok: true });
      }
    };
    img.onerror = () => resolve({ ok: false, message: "Could not decode this image file. Please select another photo." });
    img.src = objectUrl;
  });
}

export default function Scan() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState("idle");
  const [imageUrl, setImageUrl] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [modelMeta, setModelMeta] = useState("");
  const fileRef = useRef(null);

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  const reset = () => {
    setPhase("idle");
    setImageUrl("");
    setResult(null);
    setMessage("");
    setModelMeta("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const uploadCheck = validateLeafUpload(file);
    if (!uploadCheck.ok) {
      setMessage(uploadCheck.message);
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const qualityCheck = await measureLeafImage(previewUrl);
    if (!qualityCheck.ok) {
      URL.revokeObjectURL(previewUrl);
      setMessage(qualityCheck.message);
      event.target.value = "";
      return;
    }

    setImageUrl(previewUrl);
    setResult(null);
    setMessage("");
    setPhase("scanning");

    if (!api.isConfigured()) {
      setPhase("unavailable");
      setMessage("No crop vision backend is connected yet. Your photo was checked locally for quality only — no disease prediction was guessed.");
      return;
    }

    if (!localStorage.getItem("mf_token")) {
      setPhase("unavailable");
      setMessage("Please sign in on My Account first so validated crop scans can be audited securely.");
      return;
    }

    try {
      const response = await api.scanLeaf(file);
      if (!isValidatedScanResult(response)) {
        setPhase("unavailable");
        setMessage("The connected service did not return a validated crop diagnosis. Please consult your local KVK officer.");
        return;
      }
      setResult(response.prediction);
      setModelMeta(response.modelVersion);
      setPhase("result");
    } catch (error) {
      setPhase("unavailable");
      setMessage(error?.message || "Crop disease analysis is currently unavailable.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <header className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] px-2.5 py-1.5 rounded-xl">
            ← Home
          </button>
          <div>
            <h1 className="text-lg font-display text-[#1E3D26] dark:text-white leading-tight">Crop Doctor 2.0</h1>
            <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">పంట ఆకు పరీక్ష · Validated scans only (no fake AI)</p>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3">
          <p className="text-xs text-[#92400E] leading-relaxed font-body">
            <strong>Safety Notice:</strong> Unverified or random photos are rejected cleanly. Never apply chemical sprays based solely on a screen — verify with your local KVK or Agriculture Officer (<strong>Kisan Helpline: 1800-180-1551</strong>).
          </p>
        </div>

        {phase === "idle" && (
          <label className="bg-white dark:bg-[#212422] border-2 border-dashed border-[#86EFAC] dark:border-[#2F3531] rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-[#15803D] transition-colors">
            <span className="w-16 h-16 bg-[#ECF5EE] dark:bg-[#18291F] rounded-2xl flex items-center justify-center text-3xl">🌿</span>
            <span className="text-center space-y-1">
              <span className="block font-extrabold text-[#1C241B] dark:text-white text-base font-heading">Take or Upload Leaf Photo</span>
              <span className="block text-xs text-[#5C665A] dark:text-[#9CA3AF]">ఆకు స్పష్టంగా ఉన్న ఫోటో పెట్టండి (JPG, PNG, WebP · max 8 MB)</span>
            </span>
            <span className="bg-[#15803D] text-white text-sm font-bold font-heading px-6 py-3 rounded-xl">
              Choose Leaf Photo
            </span>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={handleFile} />
          </label>
        )}

        {imageUrl && (
          <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-3">
            <img src={imageUrl} alt="Uploaded crop sample" className="w-full max-h-64 object-contain rounded-xl" />
          </div>
        )}

        {phase === "scanning" && (
          <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-6 text-center">
            <div className="w-9 h-9 mx-auto border-4 border-[#15803D] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-bold text-[#1C241B] dark:text-white mt-3">Checking crop model service…</p>
            <p className="text-xs text-[#5C665A] dark:text-[#9CA3AF] mt-1">Only verified model predictions are displayed.</p>
          </div>
        )}

        {phase === "result" && result && (
          <section className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-[#15803D] dark:text-[#86EFAC] uppercase tracking-wider font-extrabold">Validated Model Screening</p>
              {modelMeta && <span className="text-[10px] text-[#6B7280]">{modelMeta}</span>}
            </div>
            <h2 className="text-lg font-extrabold text-[#1C241B] dark:text-white">{result.label}</h2>
            {result.crop && <p className="text-xs text-[#5C665A] dark:text-[#9CA3AF]">Crop detected: <strong>{result.crop}</strong></p>}
            <p className="text-sm font-bold text-[#15803D]">Confidence: {Math.round(result.confidence * 100)}%</p>
            {result.description && <p className="text-xs text-[#5C665A] dark:text-[#D1D5DB]">{result.description}</p>}
            <p className="text-[11px] text-[#92400E] bg-[#FFFBEB] rounded-xl p-2.5">
              Screening aid only. Verify exact sprays and dosage with a local Agriculture Officer before treating your crop.
            </p>
          </section>
        )}

        {phase === "unavailable" && (
          <section role="status" className="bg-white dark:bg-[#212422] border border-[#FDE68A] rounded-2xl p-4 space-y-2">
            <h2 className="font-bold text-sm text-[#92400E]">Model Diagnosis Not Available</h2>
            <p className="text-xs text-[#5C665A] dark:text-[#D1D5DB]">{message}</p>
            <p className="text-xs text-[#15803D] dark:text-[#86EFAC] font-semibold">
              Next step: Call Kisan Helpline 1800-180-1551 or check Crop Research Guides for symptom checklists.
            </p>
            <div className="flex gap-2 pt-1">
              <button onClick={() => navigate("/research")} className="bg-[#ECF5EE] text-[#15803D] text-xs font-bold px-3 py-2 rounded-xl">
                Open Crop Research
              </button>
              <button onClick={() => navigate("/profile")} className="bg-[#F6FAF6] border border-[#DCE6DE] text-[#1A1A1A] text-xs font-bold px-3 py-2 rounded-xl">
                My Account
              </button>
            </div>
          </section>
        )}

        {message && phase === "idle" && (
          <p role="alert" className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
            {message}
          </p>
        )}

        {phase !== "idle" && (
          <button onClick={reset} className="w-full bg-[#15803D] text-white font-bold py-3 rounded-xl text-sm">
            Scan Another Photo
          </button>
        )}
      </main>
    </div>
  );
}
