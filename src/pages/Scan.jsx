import React, { useEffect, useRef, useState } from "react";
import { api } from "../api.js";
import { validateLeafUpload, isValidatedScanResult } from "../utils/scanValidation.js";

export default function Scan() {
  const [phase, setPhase] = useState("idle");
  const [imageUrl, setImageUrl] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const fileRef = useRef(null);

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  const reset = () => {
    setPhase("idle");
    setImageUrl("");
    setResult(null);
    setMessage("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const validation = validateLeafUpload(file);
    if (!validation.ok) {
      setMessage(validation.message);
      event.target.value = "";
      return;
    }

    setImageUrl(URL.createObjectURL(file));
    setResult(null);
    setMessage("");
    setPhase("scanning");

    if (!api.isConfigured()) {
      setPhase("unavailable");
      setMessage("Crop image analysis is not connected yet. Your photo has not been diagnosed.");
      return;
    }

    try {
      const response = await api.scanLeaf(file);
      if (!isValidatedScanResult(response)) {
        setPhase("unavailable");
        setMessage("The connected service did not return a verifiable, validated model result. No diagnosis has been shown.");
        return;
      }
      setResult(response.prediction);
      setPhase("result");
    } catch (error) {
      setPhase("unavailable");
      setMessage(error?.message || "The crop analysis service is currently unavailable.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24">
      <header className="bg-white border-b border-[#E6DFD1] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-lg font-bold text-[#1C241B]">Plant Doctor</h1>
          <p className="text-xs text-[#5C665A]">Crop photo analysis — only validated model results are displayed</p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3">
          <p className="text-[11px] text-[#92400E] leading-relaxed">
            <strong>Important:</strong> A photo alone may not identify a crop problem reliably. Do not apply pesticides or change crop treatment based only on this tool. Confirm with a qualified agricultural officer or KVK.
          </p>
        </div>

        {phase === "idle" && (
          <label className="bg-white border-2 border-dashed border-[#D1FAE5] rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer hover:border-[#15803D]">
            <span className="w-16 h-16 bg-[#F0FDF4] rounded-2xl flex items-center justify-center text-3xl">🌿</span>
            <span className="text-center">
              <span className="block font-bold text-[#1C241B] text-sm">Choose a crop or leaf photo</span>
              <span className="block text-xs text-[#5C665A] mt-1">Use a clear, original image (JPG, PNG or WebP; up to 8 MB)</span>
            </span>
            <span className="bg-[#15803D] text-white text-sm font-semibold px-6 py-2.5 rounded-xl">Choose Photo</span>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={handleFile} />
          </label>
        )}

        {imageUrl && (
          <div className="bg-white border border-[#E6DFD1] rounded-2xl p-3">
            <img src={imageUrl} alt="Uploaded crop for review" className="w-full max-h-64 object-contain rounded-xl" />
          </div>
        )}

        {phase === "scanning" && (
          <div className="bg-white border border-[#E6DFD1] rounded-2xl p-5 text-center">
            <div className="w-9 h-9 mx-auto border-4 border-[#15803D] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-[#1C241B] mt-3">Sending image for analysis…</p>
            <p className="text-xs text-[#5C665A] mt-1">No result will be shown unless the service identifies its validated model.</p>
          </div>
        )}

        {phase === "result" && result && (
          <section className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
            <p className="text-[10px] text-[#15803D] uppercase tracking-wide font-bold">Validated model response</p>
            <h2 className="text-lg font-bold text-[#1C241B]">{result.label}</h2>
            {result.crop && <p className="text-xs text-[#5C665A]">Crop: {result.crop}</p>}
            {typeof result.confidence === "number" && <p className="text-sm text-[#1C241B]">Model confidence: {Math.round(result.confidence * 100)}%</p>}
            <p className="text-xs text-[#5C665A]">Model output is an aid, not a confirmed field diagnosis. Please verify it with an agricultural expert before taking action.</p>
          </section>
        )}

        {phase === "unavailable" && (
          <section role="status" className="bg-white border border-[#FDE68A] rounded-2xl p-4 space-y-2">
            <h2 className="font-bold text-sm text-[#92400E]">Analysis not available</h2>
            <p className="text-xs text-[#5C665A]">{message}</p>
            <p className="text-xs text-[#5C665A]">Your image has not been assigned a disease label or treatment recommendation.</p>
          </section>
        )}

        {message && phase === "idle" && <p role="alert" className="text-xs text-red-700">{message}</p>}
        {phase !== "idle" && (
          <button onClick={reset} className="w-full bg-[#15803D] text-white font-semibold py-3 rounded-xl text-sm">Choose Another Photo</button>
        )}
      </main>
    </div>
  );
}
