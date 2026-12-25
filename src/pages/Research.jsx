import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CROP_LIBRARY, RESEARCH_CATEGORIES } from "../data/crops.js";
import { INDIA_LOCATIONS, getSavedLocation } from "../data/locations.js";
import { getProductImageFallback } from "../utils/productImages.js";

export default function Research() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [compareIds, setCompareIds] = useState(["groundnut", "maize"]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [soilLayer, setSoilLayer] = useState("topsoil"); // topsoil | subsoil | deep
  const [atlasState, setAtlasState] = useState(() => getSavedLocation().state || "Andhra Pradesh");
  const [atlasDistrict, setAtlasDistrict] = useState(() => getSavedLocation().district || "Guntur");
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [savedCropIds, setSavedCropIds] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem("mf_saved_crops") || "[]");
      return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
    } catch { return []; }
  });
  const [recentCropIds, setRecentCropIds] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem("mf_recent_crops") || "[]");
      return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
    } catch { return []; }
  });
  const [shareNote, setShareNote] = useState("");

  const toggleSavedCrop = (id) => {
    setSavedCropIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      localStorage.setItem("mf_saved_crops", JSON.stringify(next));
      return next;
    });
  };

  const savedLoc = getSavedLocation();
  const zone = INDIA_LOCATIONS[savedLoc.state]?.[savedLoc.district]?.zone || "Default";

  useEffect(() => {
    const id = searchParams.get("crop");
    if (id) {
      const found = CROP_LIBRARY.find((c) => c.id === id);
      if (found) setSelectedCrop(found);
    }
  }, [searchParams]);

  const openCrop = (crop) => {
    setSelectedCrop(crop);
    setActiveStageIdx(0);
    setShareNote("");
    setSearchParams({ crop: crop.id });
    setRecentCropIds((prev) => {
      const next = [crop.id, ...prev.filter((id) => id !== crop.id)].slice(0, 4);
      localStorage.setItem("mf_recent_crops", JSON.stringify(next));
      return next;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const shareCropGuide = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareNote("Public crop guide link copied (no private farm data included).");
      } else {
        setShareNote(`Share URL: ${shareUrl}`);
      }
    } catch {
      setShareNote(`Share URL: ${shareUrl}`);
    }
    setTimeout(() => setShareNote(""), 3000);
  };

  const downloadOfflinePack = () => {
    const pack = CROP_LIBRARY.map((c) => ({
      id: c.id,
      name: c.name,
      botanical: c.botanical,
      category: c.category,
      duration: c.duration,
      climate: c.climate,
      soil: c.soil,
      varieties: c.varieties,
      seedAndSpacing: c.seedAndSpacing,
      irrigation: c.irrigation,
      nutrients: c.nutrients,
      ipm: c.ipm,
      harvestAndStorage: c.harvestAndStorage,
      source: c.source,
      lastReviewed: c.lastReviewed,
    }));
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), count: pack.length, crops: pack }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mana-farming-offline-crop-pack.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const atlasDistricts = Object.keys(INDIA_LOCATIONS[atlasState] || {});
  const atlasZone = INDIA_LOCATIONS[atlasState]?.[atlasDistrict]?.zone || "Default";

  const closeCrop = () => {
    setSelectedCrop(null);
    setSearchParams({});
  };

  const downloadOfflineGuide = (crop) => {
    const content = [
      `MANA FARMING — OFFLINE CROP REFERENCE (${crop.name})`,
      `Botanical Name: ${crop.botanical} | Category: ${crop.category} | Duration: ${crop.duration}`,
      `Location Context: ${savedLoc.district}, ${savedLoc.state} (${zone})`,
      `Sowing Window: ${crop.calendars[zone] || crop.calendars.Default}`,
      `Climate: ${crop.climate}`,
      `Soil: ${crop.soil}`,
      `Recommended Varieties: ${crop.varieties.join(", ")}`,
      `Seed & Spacing: ${crop.seedAndSpacing}`,
      `Irrigation: ${crop.waterNeed} — ${crop.irrigation}`,
      `Nutrients (SHC): ${crop.nutrients}`,
      `IPM: ${crop.ipm}`,
      `Harvest & Storage: ${crop.harvestAndStorage}`,
      `Reference: ${crop.source} (Reviewed: ${crop.lastReviewed})`,
      `Disclaimer: Verify pesticide labels with KVK / Kisan Call Centre (1800-180-1551).`,
    ].join("\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mana-farming-${crop.id}-guide.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = CROP_LIBRARY.filter((c) => {
    const q = search.toLowerCase();
    const matchQ = !q || c.name.toLowerCase().includes(q) || c.botanical.toLowerCase().includes(q) || c.overview.toLowerCase().includes(q);
    const matchC = category === "All" || c.category === category;
    return matchQ && matchC && (!savedOnly || savedCropIds.includes(c.id));
  });

  const c1 = CROP_LIBRARY.find((c) => c.id === compareIds[0]) || CROP_LIBRARY[0];
  const c2 = CROP_LIBRARY.find((c) => c.id === compareIds[1]) || CROP_LIBRARY[1];

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => (selectedCrop ? closeCrop() : navigate("/"))} className="text-xs font-bold text-[#1E3D26] dark:text-[#E9B94E] bg-[#F2F5F0] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] px-3 py-1.5 rounded-xl">
              ← {selectedCrop ? "All Crops" : "Home"}
            </button>
            <div>
              <h1 className="text-base md:text-lg font-display text-[#1E3D26] dark:text-white">
                Crop Research Library
              </h1>
              <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">
                Location: <strong>{savedLoc.district}, {savedLoc.state}</strong> ({zone})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAtlasOpen((v) => !v)}
              className="bg-[#FFF8E6] border border-[#EED9A1] text-[#72551B] text-xs font-bold px-3 py-2 rounded-xl"
            >
              {atlasOpen ? "Hide India Atlas" : "India Atlas"}
            </button>
            <button
              onClick={downloadOfflinePack}
              className="hidden sm:inline-block bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] text-[#1E3D26] dark:text-[#86EFAC] text-xs font-bold px-3 py-2 rounded-xl"
            >
              Offline Pack
            </button>
            <button
              onClick={() => setCompareOpen((v) => !v)}
              className="bg-[#1E3D26] text-white text-xs font-bold px-3.5 py-2 rounded-xl"
            >
              {compareOpen ? "Close Compare" : "Compare Crops"}
            </button>
            <button
              onClick={() => navigate("/support?tab=feedback&topic=crop")}
              className="hidden md:inline-block bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] text-[#1E3D26] dark:text-[#86EFAC] text-xs font-bold px-3 py-2 rounded-xl"
            >
              Report Correction
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-5 space-y-5">
        {/* Field Photography Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-card">
          <img
            src="https://images.unsplash.com/photo-1560493676-04071c5f467b?w=1200&h=240&fit=crop&q=80"
            alt="Cultivated Indian crop fields"
            className="w-full h-24 md:h-28 object-cover"
          />
          <div className="absolute inset-0 bg-[#1E3D26]/78 flex flex-wrap items-center justify-between gap-2 px-5 text-white">
            <p className="text-xs md:text-sm max-w-2xl">
              📚 Guides synthesize <strong>ICAR, ANGRAU / PJTSAU & KVK</strong> practices for 16 crops. Always verify chemical labels locally.
            </p>
            <button onClick={() => navigate("/weather")} className="bg-[#E9B94E] text-[#142318] text-xs font-extrabold px-3.5 py-1.5 rounded-full">
              Farm Weather →
            </button>
          </div>
        </div>

        {/* India Agriculture Explorer (State -> District -> Zone Windows) */}
        {atlasOpen && (
          <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 md:p-5 space-y-3 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#1E3D26] dark:text-white">India Agriculture Atlas</h2>
                <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">
                  Explore regional agro-climatic zones & seasonal crop calendars
                </p>
              </div>
              <div className="flex gap-2">
                <select
                  value={atlasState}
                  onChange={(e) => {
                    const st = e.target.value;
                    setAtlasState(st);
                    const firstDist = Object.keys(INDIA_LOCATIONS[st] || {})[0] || "";
                    setAtlasDistrict(firstDist);
                  }}
                  className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-1.5 text-xs font-bold"
                >
                  {Object.keys(INDIA_LOCATIONS).map((s) => <option key={s}>{s}</option>)}
                </select>
                <select
                  value={atlasDistrict}
                  onChange={(e) => setAtlasDistrict(e.target.value)}
                  className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-1.5 text-xs font-bold"
                >
                  {atlasDistricts.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {CROP_LIBRARY.slice(0, 6).map((c) => (
                <button
                  key={c.id}
                  onClick={() => openCrop(c)}
                  className="text-left bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] hover:border-[#1E3D26] rounded-2xl p-3"
                >
                  <p className="font-extrabold text-[#1E3D26] dark:text-[#86EFAC]">{c.name}</p>
                  <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">
                    Zone ({atlasZone}): {c.calendars[atlasZone] || c.calendars.Default}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Crop Comparison Tool */}
        {compareOpen && (
          <section className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 md:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-extrabold font-heading">Compare Crops Side-by-Side</h2>
              <div className="flex items-center gap-2">
                <select value={compareIds[0]} onChange={(e) => setCompareIds([e.target.value, compareIds[1]])} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-1.5 text-xs font-bold">
                  {CROP_LIBRARY.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <span className="text-xs font-bold text-[#636B66]">vs</span>
                <select value={compareIds[1]} onChange={(e) => setCompareIds([compareIds[0], e.target.value])} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-1.5 text-xs font-bold">
                  {CROP_LIBRARY.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[c1, c2].map((crop) => (
                <div key={crop.id} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-3">
                    <img src={crop.img} alt={crop.name} className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <h3 className="font-extrabold text-sm">{crop.name}</h3>
                      <p className="text-[11px] text-[#636B66] dark:text-[#9CA3AF]">{crop.category} · {crop.duration}</p>
                    </div>
                  </div>
                  <p><strong>Water Need:</strong> {crop.waterNeed}</p>
                  <p><strong>Soil:</strong> {crop.soil}</p>
                  <p><strong>Zone Calendar ({zone}):</strong> {crop.calendars[zone] || crop.calendars.Default}</p>
                  <p><strong>Expected Yield (conditional):</strong> {crop.yieldRange}</p>
                  <p className="text-[11px] text-[#636B66] dark:text-[#9CA3AF]"><strong>Source:</strong> {crop.source}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* DETAIL VIEW */}
        {selectedCrop ? (
          <article className="space-y-4">
            <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-3">
                <img src={selectedCrop.img} alt={selectedCrop.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(selectedCrop.category === "Cereals" ? "Grains" : selectedCrop.category); }} className="w-full h-56 md:h-full object-cover" />
                <div className="md:col-span-2 p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-[#15803D] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase">{selectedCrop.category}</span>
                    <span className="bg-[#FDF4DC] text-[#B7791F] text-[10px] font-bold px-2.5 py-1 rounded-lg">Duration: {selectedCrop.duration}</span>
                    <span className="text-[11px] text-[#636B66] dark:text-[#9CA3AF] ml-auto">Reviewed: {selectedCrop.lastReviewed}</span>
                  </div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-2xl font-extrabold font-heading">{selectedCrop.name} <span className="text-sm font-normal italic text-[#636B66]">({selectedCrop.botanical})</span></h2>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleSavedCrop(selectedCrop.id)} className="rounded-xl border border-[#DCE6DE] px-3 py-2 text-xs font-bold text-[#15803D]" aria-pressed={savedCropIds.includes(selectedCrop.id)}>{savedCropIds.includes(selectedCrop.id) ? "♥ Saved" : "♡ Save guide"}</button>
                      <button type="button" onClick={shareCropGuide} className="rounded-xl border border-[#DCE6DE] px-3 py-2 text-xs font-bold text-[#1E3D26] dark:text-white">Share Link</button>
                    </div>
                  </div>
                  {shareNote && <p role="status" className="text-xs font-bold text-[#15803D]">{shareNote}</p>}
                  <p className="text-sm text-[#3F4742] dark:text-[#D1D5DB] leading-relaxed">{selectedCrop.overview}</p>
                  <div className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl p-3 text-xs">
                    <strong className="text-[#15803D] dark:text-[#E9B94E]">Sowing Window for {savedLoc.district} ({zone}):</strong>{" "}
                    {selectedCrop.calendars[zone] || selectedCrop.calendars.Default}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: "Climate & Soil Requirements", body: `Climate: ${selectedCrop.climate}\n\nSoil: ${selectedCrop.soil}` },
                { title: "Recommended Varieties", body: selectedCrop.varieties.join(" · ") },
                { title: "Seed Treatment, Spacing & Planting", body: selectedCrop.seedAndSpacing },
                { title: "Irrigation & Water Management", body: `${selectedCrop.waterNeed}\n\n${selectedCrop.irrigation}` },
                { title: "Nutrient Management (SHC-Based)", body: selectedCrop.nutrients },
                { title: "Integrated Pest & Disease Management", body: selectedCrop.ipm },
                { title: "Harvesting & Post-Harvest Storage", body: selectedCrop.harvestAndStorage },
                { title: "Yield Range & Market Notes", body: `Yield: ${selectedCrop.yieldRange}\n\nMarket: ${selectedCrop.marketNotes}` },
              ].map((sec) => (
                <div key={sec.title} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 space-y-1.5">
                  <h3 className="text-sm font-extrabold text-[#15803D] dark:text-[#E9B94E] font-heading">{sec.title}</h3>
                  <p className="text-xs text-[#3F4742] dark:text-[#D1D5DB] whitespace-pre-line leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>

            {/* Crop Time Machine (Interactive Seed-to-Harvest Stages) */}
            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold font-heading text-[#1E3D26] dark:text-white">
                  Mana Crop Time Machine · Seed-to-Harvest
                </h3>
                <span className="text-[10px] font-bold text-[#5B6B61]">Tap a stage</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCrop.stages.map((st, idx) => (
                  <button
                    key={st}
                    onClick={() => setActiveStageIdx(idx)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                      activeStageIdx === idx
                        ? "bg-[#1E3D26] text-white border-[#1E3D26]"
                        : "bg-[#FAF8F2] dark:bg-[#141A16] border-[#E5E0D4] dark:border-[#2A362E]"
                    }`}
                  >
                    {idx + 1}. {st}
                  </button>
                ))}
              </div>
              <div className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-xl p-3 text-xs text-[#334139] dark:text-[#D1D5DB]">
                <strong>Stage {activeStageIdx + 1} ({selectedCrop.stages[activeStageIdx] || "Growth"}):</strong>{" "}
                {activeStageIdx === 0
                  ? selectedCrop.seedAndSpacing
                  : activeStageIdx === selectedCrop.stages.length - 1
                    ? selectedCrop.harvestAndStorage
                    : activeStageIdx === 1
                      ? selectedCrop.nutrients
                      : `${selectedCrop.irrigation} · ${selectedCrop.ipm}`}
              </div>
            </div>

            {/* Mana Underground Explorer (Soil Layers & Root Profile) */}
            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-extrabold font-heading text-[#1E3D26] dark:text-white">
                Underground Soil & Root Explorer
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: "topsoil", depth: "0–15 cm", label: "Topsoil & Root Crown", tone: "bg-[#E9F5EC] border-[#86EFAC] text-[#15803D]" },
                  { id: "subsoil", depth: "15–45 cm", label: "Subsoil Nutrient & Moisture Zone", tone: "bg-[#FFF8E6] border-[#EED9A1] text-[#72551B]" },
                  { id: "deep", depth: "45+ cm", label: "Deep Drainage & Capillary Base", tone: "bg-[#F2F5F0] border-[#DCE4D9] text-[#1E3D26]" },
                ].map((layer) => (
                  <button
                    key={layer.id}
                    onClick={() => setSoilLayer(layer.id)}
                    className={`rounded-xl p-3 text-left border transition-all ${layer.tone} ${soilLayer === layer.id ? "ring-2 ring-[#1E3D26]" : "opacity-80"}`}
                  >
                    <p className="text-[10px] font-extrabold uppercase">{layer.depth}</p>
                    <p className="text-xs font-bold mt-0.5">{layer.label}</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#5B6B61] dark:text-[#D1D5DB] bg-[#FAF8F2] dark:bg-[#141A16] rounded-xl p-3 border border-[#EDE7DA] dark:border-[#2A362E]">
                {soilLayer === "topsoil"
                  ? `Topsoil (0–15 cm): Soil Health Card zig-zag samples come from this layer. Target profile for ${selectedCrop.name}: ${selectedCrop.soil}`
                  : soilLayer === "subsoil"
                    ? `Subsoil (15–45 cm): Active feeder roots absorb moisture and split NPK nutrients here. ${selectedCrop.waterNeed}.`
                    : `Deep zone (45+ cm): Prevents root rot and waterlogging when field drainage bunds stay clear during heavy monsoon spells.`}
              </p>
            </div>

            {/* Crop DNA Connections: Rotation & Ecosystem Links */}
            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-4 space-y-2.5">
              <h3 className="text-sm font-extrabold text-[#1E3D26] dark:text-[#E9B94E]">
                Connected Farming Actions for {selectedCrop.name}
              </h3>
              <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">
                Botanical family & rotation principle: pair cereal/oilseed rotations with legume pulses (Red Gram, Black Gram) after harvest to replenish soil nitrogen and break pest cycles.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={() => navigate("/scan")} className="bg-[#15803D] text-white text-xs font-bold px-3.5 py-2 rounded-xl">
                  Scan in Plant Scanner →
                </button>
                <button onClick={() => navigate("/agriverse")} className="bg-[#1E3D26] text-white text-xs font-bold px-3.5 py-2 rounded-xl">
                  Plant Science 360
                </button>
                <button onClick={() => navigate("/farm")} className="bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] border border-[#DCE4D9] dark:border-[#2A362E] text-xs font-bold px-3.5 py-2 rounded-xl">
                  Log in Farm Journal
                </button>
                <button onClick={() => navigate(`/ai?crop=${encodeURIComponent(selectedCrop.name)}`)} className="bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] border border-[#DCE4D9] dark:border-[#2A362E] text-xs font-bold px-3.5 py-2 rounded-xl">
                  Ask Mana AI Copilot
                </button>
                <button onClick={() => downloadOfflineGuide(selectedCrop)} className="bg-[#FFF8E6] text-[#72551B] border border-[#EED9A1] text-xs font-bold px-3.5 py-2 rounded-xl">
                  Download Offline Guide (.txt)
                </button>
                <button onClick={() => navigate("/profit")} className="bg-[#FAF8F2] dark:bg-[#141A16] text-[#1E3D26] dark:text-white border border-[#E5E0D4] dark:border-[#2A362E] text-xs font-bold px-3.5 py-2 rounded-xl">
                  Estimate Profit
                </button>
              </div>
            </div>

            {/* References & Escalation */}
            <div className="bg-[#FDF4DC] dark:bg-[#2B2416] border border-[#E9B94E] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#5C4108] dark:text-[#FDE68A]">
                <p><strong>Reference:</strong> {selectedCrop.source} (Last reviewed: {selectedCrop.lastReviewed})</p>{selectedCrop.sourceUrl && <p className="mt-1"><a href={selectedCrop.sourceUrl} target="_blank" rel="noreferrer" className="underline font-semibold">Open source material ↗</a></p>}
                <p className="mt-0.5">Never guess pesticide dosages. For farm-specific diagnosis, call Kisan Call Centre: <strong>1800-180-1551</strong> or consult your local KVK.</p>
              </div>
              <button onClick={() => navigate("/ai")} className="bg-[#15803D] text-white text-xs font-bold px-4 py-2 rounded-xl">
                Ask Mana AI →
              </button>
            </div>
          </article>
        ) : (
          /* LIBRARY LIST VIEW */
          <>
            <div className="flex flex-col md:flex-row gap-3">
              <input
                type="text"
                placeholder="Search crops (Rice, Maize, Red Gram, Groundnut, Cotton, Chilli...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-4 py-2.5 text-xs outline-none focus:border-[#15803D]"
              />
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {RESEARCH_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold font-heading border ${
                      category === cat.id
                        ? "bg-[#15803D] text-white border-[#15803D]"
                        : "bg-white dark:bg-[#212422] border-[#DCE6DE] dark:border-[#2F3531]"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
                <button onClick={() => setSavedOnly((value) => !value)} aria-pressed={savedOnly} className={"flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold border " + (savedOnly ? "bg-[#B7791F] text-white border-[#B7791F]" : "bg-white dark:bg-[#212422] border-[#DCE6DE] dark:border-[#2F3531]")}>♥ Saved ({savedCropIds.length})</button>
              </div>
            </div>
            {filtered.length === 0 && <div className="rounded-2xl border border-[#DCE6DE] bg-white dark:bg-[#212422] p-8 text-center"><p className="font-bold text-sm">No crop guides found</p><p className="text-xs text-[#636B66] mt-1">Try another crop name or clear the saved-only filter.</p></div>}
            {recentCropIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#5B6B61] dark:text-[#9CA3AF]">Recently viewed:</span>
                {recentCropIds.map((id) => {
                  const item = CROP_LIBRARY.find((c) => c.id === id);
                  if (!item) return null;
                  return (
                    <button key={id} type="button" onClick={() => openCrop(item)} className="px-3 py-1 rounded-full bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] font-bold text-[#15803D] dark:text-[#86EFAC]">
                      {item.name}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filtered.map((crop) => (
                <div key={crop.id} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl overflow-hidden flex flex-col shadow-card">
                  <img src={crop.img} alt={crop.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(crop.category === "Cereals" ? "Grains" : crop.category); }} className="w-full h-40 object-cover" loading="lazy" />
                  <div className="p-4 flex flex-col flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-[#16A34A] bg-[#F6FAF6] dark:bg-[#181818] px-2 py-0.5 rounded-md">
                        {crop.category}
                      </span>
                      <span className="text-[10px] text-[#636B66] dark:text-[#9CA3AF]">{crop.duration}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2"><h2 className="text-base font-extrabold font-heading">{crop.name}</h2><button onClick={() => toggleSavedCrop(crop.id)} aria-label={savedCropIds.includes(crop.id) ? "Remove saved crop" : "Save crop"} className="text-lg text-[#15803D]">{savedCropIds.includes(crop.id) ? "♥" : "♡"}</button></div>
                    <p className="text-xs text-[#636B66] dark:text-[#9CA3AF] line-clamp-2">{crop.overview}</p>
                    <p className="text-[11px] text-[#252B27] dark:text-[#D1D5DB] pt-1">
                      <strong>{savedLoc.district}:</strong> {crop.calendars[zone] || crop.calendars.Default}
                    </p>
                    <button
                      onClick={() => openCrop(crop)}
                      className="mt-auto w-full bg-[#15803D] hover:bg-[#16A34A] text-white text-xs font-bold font-heading py-2.5 rounded-xl transition-colors"
                    >
                      Research this crop →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
