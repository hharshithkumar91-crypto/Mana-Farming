import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { CROP_LIBRARY } from "../data/crops.js";
import { assessImageMetrics, isValidatedScanResult, validateLeafUpload } from "../utils/scanValidation.js";
import { SourceBadge } from "../components/common/ThemeStates.jsx";

const LOCAL_SCANS_KEY = "mf_plant_scans";

const SCAN_MODES = [
  { id: "identify", label: "Identify Plant", desc: "Species, family & crop guide match" },
  { id: "count_fruits", label: "Count Fruits & Flowers", desc: "Log visible vs whole-plant range" },
  { id: "growth_stage", label: "Growth Stage", desc: "Seedling to fruiting milestone" },
  { id: "health", label: "Health Screening", desc: "Check visible leaf & pest symptoms" },
];

const GROWTH_STAGES = [
  { id: "seedling", label: "Seedling" },
  { id: "vegetative", label: "Vegetative" },
  { id: "flowering", label: "Flowering" },
  { id: "fruiting", label: "Fruiting / Podding" },
  { id: "maturity", label: "Maturity" },
  { id: "not_assessed", label: "Not Assessed" },
];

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
  const isAuth = Boolean(api.isConfigured() && localStorage.getItem("mf_token"));
  const [scanMode, setScanMode] = useState("identify");
  const [phase, setPhase] = useState("idle");
  const [imageUrl, setImageUrl] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [modelMeta, setModelMeta] = useState("");
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_SCANS_KEY)) || []; } catch { return []; }
  });
  const [obsForm, setObsForm] = useState({
    cropId: CROP_LIBRARY[0].id,
    growthStage: "fruiting",
    visibleFruitCount: "",
    visibleFlowerCount: "",
    estimatedTotalRange: "",
    notes: "",
  });
  const [actualDraft, setActualDraft] = useState({});
  const [statusNote, setStatusNote] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (!isAuth) return;
    api.getScanHistory()
      .then((res) => Array.isArray(res?.scans) && setHistory(res.scans))
      .catch(() => {});
  }, [isAuth]);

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

  const speakSummary = (text) => {
    if (!window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const savedLang = localStorage.getItem("mf_lang");
    utter.lang = savedLang === "te" ? "te-IN" : savedLang === "hi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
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
      setMessage("No crop vision backend is connected yet. Your photo was checked locally for quality only — no species, fruit count, or disease prediction was guessed.");
      return;
    }

    if (!localStorage.getItem("mf_token")) {
      setPhase("unavailable");
      setMessage("Please sign in on My Account first so validated plant scans can be audited securely.");
      return;
    }

    try {
      const response = await api.scanLeaf(file);
      if (!isValidatedScanResult(response)) {
        setPhase("unavailable");
        setMessage("The connected vision service did not return a confident crop identification. Please consult your local KVK officer.");
        return;
      }
      setResult(response.prediction);
      setModelMeta(response.modelVersion);
      setPhase("result");
    } catch (error) {
      setPhase("unavailable");
      setMessage(error?.message || "Plant vision analysis is currently unavailable.");
    }
  };

  const selectedCropMeta = CROP_LIBRARY.find((c) => c.id === obsForm.cropId) || CROP_LIBRARY[0];

  const handleSaveObservation = async () => {
    setStatusNote("");
    const payload = {
      scanMode,
      plantCommonName: result?.crop || selectedCropMeta.name,
      scientificName: selectedCropMeta.botanical,
      cropCategory: selectedCropMeta.category,
      growthStage: obsForm.growthStage,
      visibleFruitCount: obsForm.visibleFruitCount === "" ? null : Number(obsForm.visibleFruitCount),
      visibleFlowerCount: obsForm.visibleFlowerCount === "" ? null : Number(obsForm.visibleFlowerCount),
      estimatedTotalRange: obsForm.estimatedTotalRange.trim(),
      confidence: result?.confidence ?? null,
      modelVersion: modelMeta || "farmer_field_observation",
      sourceType: result ? "validated_vision_model" : "farmer_observation",
      notes: obsForm.notes.trim(),
    };

    if (isAuth) {
      try {
        const res = await api.saveScanRecord(payload);
        setHistory((prev) => [res.scan, ...prev]);
        setObsForm({ ...obsForm, visibleFruitCount: "", visibleFlowerCount: "", estimatedTotalRange: "", notes: "" });
        return setStatusNote("Scan & field observation saved to your account history.");
      } catch (err) {
        return setStatusNote(err?.message || "Could not save scan record.");
      }
    }

    const localItem = { _id: `local_${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
    const next = [localItem, ...history];
    setHistory(next);
    localStorage.setItem(LOCAL_SCANS_KEY, JSON.stringify(next));
    setObsForm({ ...obsForm, visibleFruitCount: "", visibleFlowerCount: "", estimatedTotalRange: "", notes: "" });
    setStatusNote("Saved to local Scan History on this device.");
  };

  const handleSaveActual = async (scanItem) => {
    const kgVal = actualDraft[scanItem._id];
    if (kgVal === undefined || kgVal === "") return;
    const numKg = Number(kgVal);
    if (!Number.isFinite(numKg) || numKg < 0) return;

    if (isAuth && /^[a-f0-9]{24}$/i.test(String(scanItem._id))) {
      try {
        const res = await api.updateScanActualHarvest(scanItem._id, { actualHarvestKg: numKg });
        setHistory((prev) => prev.map((s) => (s._id === scanItem._id ? res.scan : s)));
        return setStatusNote("Actual harvest weight updated for comparison.");
      } catch (err) {
        return setStatusNote(err?.message || "Could not update actual harvest.");
      }
    }

    const next = history.map((s) => (s._id === scanItem._id ? { ...s, actualHarvestKg: numKg } : s));
    setHistory(next);
    localStorage.setItem(LOCAL_SCANS_KEY, JSON.stringify(next));
  };

  return (
    <div className="min-h-screen bg-[var(--mf-bg)] pb-24">
      <header style={{ backgroundColor: "var(--mf-header-bg)" }} className="backdrop-blur-md border-b border-[var(--mf-border)] sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate("/")} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-display text-[var(--mf-text)] leading-tight">Mana Plant Scanner</h1>
              <p className="text-xs text-[var(--mf-text-muted)]">Identify · Count · Understand · Grow (Validated models & field logs only)</p>
            </div>
          </div>
          <SourceBadge kind="verified" label="Zero Fabricated Predictions" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3.5 text-xs text-[#92400E] leading-relaxed">
          <strong>Scientific Transparency:</strong> A single photo only shows <em>visible</em> fruits and leaves—hidden fruits behind foliage cannot be counted reliably from one angle. Never apply chemical sprays solely from a screen; confirm with your local KVK or Kisan Helpline (<strong>1800-180-1551</strong>).
        </div>

        {/* Scan Mode Selector */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SCAN_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setScanMode(m.id)}
              className={`p-3 rounded-2xl border text-left transition-all ${
                scanMode === m.id
                  ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                  : "mf-card hover:border-[var(--mf-accent)]"
              }`}
            >
              <p className="text-xs font-extrabold">{m.label}</p>
              <p className={`text-[10px] mt-0.5 ${scanMode === m.id ? "opacity-90" : "text-[var(--mf-text-muted)]"}`}>{m.desc}</p>
            </button>
          ))}
        </section>

        {phase === "idle" && (
          <label className="mf-card border-2 border-dashed border-[var(--mf-accent)]/50 p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-[var(--mf-accent)] transition-colors">
            <span className="w-16 h-16 bg-[var(--mf-surface-alt)] rounded-2xl flex items-center justify-center text-3xl">🌿</span>
            <span className="text-center space-y-1">
              <span className="block font-extrabold text-[var(--mf-text)] text-base font-heading">Take Camera Photo or Upload Plant Image</span>
              <span className="block text-xs text-[var(--mf-text-muted)]">స్పష్టమైన వెలుతురులో ఫోటో తీయండి (JPG, PNG, WebP · max 8 MB)</span>
            </span>
            <span className="mf-btn-primary text-sm px-6 py-3 rounded-xl inline-flex items-center">
              Choose Plant / Leaf Photo
            </span>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={handleFile} />
          </label>
        )}

        {imageUrl && (
          <div className="mf-card p-3">
            <img src={imageUrl} alt="Uploaded crop sample" className="w-full max-h-64 object-contain rounded-xl" />
          </div>
        )}

        {phase === "scanning" && (
          <div className="mf-card p-6 text-center">
            <div className="w-9 h-9 mx-auto border-4 border-[var(--mf-accent)] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-bold text-[var(--mf-text)] mt-3">Checking crop vision model service…</p>
            <p className="text-xs text-[var(--mf-text-muted)] mt-1">Only validated model predictions are displayed.</p>
          </div>
        )}

        {phase === "result" && result && (
          <section className="mf-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <SourceBadge kind="verified" label="Validated Vision Screening" />
              {modelMeta && <span className="text-[10px] text-[var(--mf-text-muted)]">{modelMeta}</span>}
            </div>
            <h2 className="text-lg font-extrabold text-[var(--mf-text)]">{result.label}</h2>
            {result.crop && <p className="text-xs text-[var(--mf-text-muted)]">Crop detected: <strong>{result.crop}</strong></p>}
            <p className="text-sm font-bold text-[var(--mf-accent)]">Confidence: {Math.round(result.confidence * 100)}%</p>
            {result.description && <p className="text-xs text-[var(--mf-text-muted)]">{result.description}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => speakSummary(`${result.crop || ""} ${result.label}. Confidence ${Math.round(result.confidence * 100)} percent.`)} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
                🔊 Read Result Aloud
              </button>
              <button type="button" onClick={() => navigate(`/ai?crop=${encodeURIComponent(result.crop || result.label)}`)} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
                Ask Mana AI →
              </button>
              <button type="button" onClick={() => navigate("/support?tab=feedback&topic=scanner")} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
                Report Result Issue
              </button>
            </div>
          </section>
        )}

        {phase === "unavailable" && (
          <section role="status" className="mf-card border-[#FDE68A] p-4 space-y-2">
            <h2 className="font-bold text-sm text-[#92400E]">Vision Model Unavailable — Honest Fallback</h2>
            <p className="text-xs text-[var(--mf-text-muted)]">{message}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={() => navigate("/research")} className="mf-btn-secondary text-xs px-3 py-2 rounded-xl">
                Open Crop Universe
              </button>
              <button type="button" onClick={() => navigate("/ai")} className="mf-btn-secondary text-xs px-3 py-2 rounded-xl">
                Ask Mana AI
              </button>
              <button type="button" onClick={() => navigate("/profile")} className="mf-btn-secondary text-xs px-3 py-2 rounded-xl">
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
          <button type="button" onClick={reset} className="w-full mf-btn-primary py-3 rounded-xl text-sm">
            Scan Another Photo
          </button>
        )}

        {/* Log Field Observation & Visible vs Estimate Tracker */}
        <section className="mf-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">
                Log Field Plant Observation & Fruit Count
              </h2>
              <p className="text-[11px] text-[var(--mf-text-muted)]">
                Connect your observation to Crop Universe, Growth Timeline, and Actual Harvest comparison
              </p>
            </div>
            <SourceBadge kind="farmer" label="Farmer Observation" />
          </div>

          {statusNote && (
            <p className="text-xs font-semibold text-[var(--mf-accent)] mf-surface-alt px-3 py-2">{statusNote}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <select
              value={obsForm.cropId}
              onChange={(e) => setObsForm({ ...obsForm, cropId: e.target.value })}
              className="mf-input rounded-xl px-3 py-2 font-semibold"
            >
              {CROP_LIBRARY.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.botanical})</option>
              ))}
            </select>
            <select
              value={obsForm.growthStage}
              onChange={(e) => setObsForm({ ...obsForm, growthStage: e.target.value })}
              className="mf-input rounded-xl px-3 py-2 font-semibold"
            >
              {GROWTH_STAGES.map((g) => (
                <option key={g.id} value={g.id}>Stage: {g.label}</option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              placeholder="Visible fruits observed in photo/field"
              value={obsForm.visibleFruitCount}
              onChange={(e) => setObsForm({ ...obsForm, visibleFruitCount: e.target.value })}
              className="mf-input rounded-xl px-3 py-2"
            />
            <input
              type="number"
              min="0"
              placeholder="Visible flowers observed"
              value={obsForm.visibleFlowerCount}
              onChange={(e) => setObsForm({ ...obsForm, visibleFlowerCount: e.target.value })}
              className="mf-input rounded-xl px-3 py-2"
            />
            <input
              type="text"
              placeholder="Whole-plant estimate range (e.g. 18–24 fruits)"
              value={obsForm.estimatedTotalRange}
              onChange={(e) => setObsForm({ ...obsForm, estimatedTotalRange: e.target.value })}
              className="mf-input rounded-xl px-3 py-2"
            />
            <input
              type="text"
              placeholder="Field notes (angle, leaf spots, irrigation)"
              value={obsForm.notes}
              onChange={(e) => setObsForm({ ...obsForm, notes: e.target.value })}
              className="mf-input rounded-xl px-3 py-2"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleSaveObservation} className="mf-btn-primary text-xs px-4 py-2 rounded-xl">
              Save to Plant Identity History
            </button>
            <button type="button" onClick={() => navigate(`/research?crop=${selectedCropMeta.id}`)} className="mf-btn-secondary text-xs px-3 py-2 rounded-xl">
              View {selectedCropMeta.name} Guide →
            </button>
          </div>
        </section>

        {/* Scan & Production Comparison History */}
        {history.length > 0 && (
          <section className="mf-card p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">
              Plant Identity & Harvest Comparison History ({history.length})
            </h2>
            <div className="space-y-2">
              {history.slice(0, 8).map((item) => (
                <div key={item._id} className="mf-surface-alt p-3 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-[var(--mf-text)]">
                        {item.plantCommonName}{" "}
                        {item.scientificName && <span className="italic font-normal text-[var(--mf-text-muted)]">({item.scientificName})</span>}
                      </p>
                      <p className="text-[11px] text-[var(--mf-text-muted)]">
                        Mode: {item.scanMode} · Stage: {item.growthStage} · {new Date(item.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <SourceBadge
                      kind={item.sourceType === "validated_vision_model" ? "verified" : "farmer"}
                      label={item.sourceType === "validated_vision_model" ? "Vision Model" : "Farmer Entry"}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <div className="mf-card p-2">
                      <span className="text-[var(--mf-text-muted)] block">Visible Fruits</span>
                      <strong>{item.visibleFruitCount ?? "—"}</strong>
                    </div>
                    <div className="mf-card p-2">
                      <span className="text-[var(--mf-text-muted)] block">Whole-Plant Est.</span>
                      <strong>{item.estimatedTotalRange || "—"}</strong>
                    </div>
                    <div className="mf-card p-2">
                      <span className="text-[var(--mf-text-muted)] block">Actual Harvest</span>
                      <strong>{item.actualHarvestKg !== null && item.actualHarvestKg !== undefined ? `${item.actualHarvestKg} kg` : "Pending"}</strong>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="Enter actual harvest (kg)"
                      value={actualDraft[item._id] ?? ""}
                      onChange={(e) => setActualDraft({ ...actualDraft, [item._id]: e.target.value })}
                      className="flex-1 mf-input rounded-lg px-2.5 py-1 text-xs"
                    />
                    <button type="button" onClick={() => handleSaveActual(item)} className="mf-btn-secondary text-[11px] px-3 py-1 rounded-lg">
                      Update Actual
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
