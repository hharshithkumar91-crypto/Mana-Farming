import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSavedLocation } from "../data/locations.js";
import { api } from "../api.js";

// Deterministic crop planning reference guides for Andhra Pradesh & Telangana.
// Figures are rough starting ranges, not guaranteed yields or live market returns.
const CROP_OPTIONS = [
  {
    id: "paddy",
    name: "Paddy (వరి)",
    soils: ["clay", "alluvial", "loamy"],
    water: ["canal", "borewell", "river"],
    minBudgetPerAcre: 18000,
    maxBudgetPerAcre: 26000,
    durationDays: 120,
    level: "Beginner-friendly",
    reason: "Stable regional demand with strong MSP procurement and well-known nursery practices.",
    tasks: [
      { day: 0, task: "Soil test & basal FYM application" },
      { day: 7, task: "Seed selection & nursery bed sowing" },
      { day: 21, task: "Transplant seedlings at 20x15 cm spacing" },
      { day: 35, task: "First nitrogen top-dress & weed check" },
      { day: 60, task: "Monitor leaf folder / stem borer" },
      { day: 105, task: "Drain field 10 days before harvest" },
      { day: 120, task: "Harvest & dry grain to safe moisture" },
    ],
  },
  {
    id: "groundnut",
    name: "Groundnut (వేరుశెనగ)",
    soils: ["sandy", "loamy", "red"],
    water: ["rainfed", "borewell", "well"],
    minBudgetPerAcre: 14000,
    maxBudgetPerAcre: 22000,
    durationDays: 105,
    level: "Beginner-friendly",
    reason: "Lower water requirement than paddy and improves soil nitrogen naturally.",
    tasks: [
      { day: 0, task: "Deep ploughing & Trichoderma seed treatment" },
      { day: 5, task: "Line sowing at recommended spacing" },
      { day: 22, task: "Inter-cultivation & earthing up" },
      { day: 35, task: "Gypsum application during pegging" },
      { day: 55, task: "Check lower leaves for leaf spot" },
      { day: 105, task: "Harvest, strip & sun-dry pods" },
    ],
  },
  {
    id: "maize",
    name: "Maize (మొక్కజొన్న)",
    soils: ["loamy", "black", "alluvial", "red"],
    water: ["rainfed", "borewell", "well", "canal"],
    minBudgetPerAcre: 12000,
    maxBudgetPerAcre: 19000,
    durationDays: 105,
    level: "Beginner-friendly",
    reason: "Shorter crop cycle with flexible feed/grain buyers and manageable input cost.",
    tasks: [
      { day: 0, task: "Seed treatment & ridge/furrow sowing" },
      { day: 15, task: "Thinning & gap filling" },
      { day: 28, task: "First top-dress nitrogen & weeding" },
      { day: 45, task: "Inspect whorls for fall armyworm" },
      { day: 85, task: "Check grain fill & moisture" },
      { day: 105, task: "Harvest when husks turn straw yellow" },
    ],
  },
  {
    id: "chilli",
    name: "Chilli (మిర్చి)",
    soils: ["black", "loamy", "red"],
    water: ["borewell", "well", "canal"],
    minBudgetPerAcre: 38000,
    maxBudgetPerAcre: 58000,
    durationDays: 150,
    level: "Needs careful pest care",
    reason: "Higher income potential with drip irrigation, but needs steady scouting for thrips/mites.",
    tasks: [
      { day: 0, task: "Raised nursery bed & solarization" },
      { day: 30, task: "Transplant seedlings with drip setup" },
      { day: 45, task: "First balanced fertigation" },
      { day: 60, task: "Sticky traps & IPM scouting for thrips" },
      { day: 115, task: "First green chilli picking" },
      { day: 150, task: "Dry red chilli picking & grading" },
    ],
  },
  {
    id: "cotton",
    name: "Cotton (పత్తి)",
    soils: ["black", "loamy"],
    water: ["rainfed", "borewell"],
    minBudgetPerAcre: 20000,
    maxBudgetPerAcre: 32000,
    durationDays: 160,
    level: "Intermediate",
    reason: "Suited to black soils with pheromone trap monitoring for pink bollworm.",
    tasks: [
      { day: 0, task: "Bed preparation & sowing" },
      { day: 25, task: "Thinning & early weeding" },
      { day: 45, task: "Install pheromone traps for monitoring" },
      { day: 60, task: "Neem-based preventive spray if needed" },
      { day: 95, task: "Square & bollworm threshold inspection" },
      { day: 155, task: "Clean first picking & moisture check" },
    ],
  },
  {
    id: "pulses",
    name: "Black / Green Gram (మినుము / పెసర)",
    soils: ["loamy", "black", "red", "sandy"],
    water: ["rainfed", "well", "canal"],
    minBudgetPerAcre: 8000,
    maxBudgetPerAcre: 14000,
    durationDays: 75,
    level: "Beginner-friendly",
    reason: "Fast 70–80 day harvest, low input budget, and builds organic fertility.",
    tasks: [
      { day: 0, task: "Rhizobium seed treatment & sowing" },
      { day: 20, task: "Light weeding & drainage check" },
      { day: 40, task: "Flowering inspection for pod borer" },
      { day: 75, task: "Harvest dry pods & clean grading" },
    ],
  },
];

const SOIL_CHOICES = [
  { id: "loamy", label: "Loamy (ఒండ్రు)" },
  { id: "black", label: "Black (నల్లరేగడి)" },
  { id: "red", label: "Red (ఎర్ర నేల)" },
  { id: "sandy", label: "Sandy (ఇసుక నేల)" },
  { id: "clay", label: "Clay (బంక మట్టి)" },
  { id: "alluvial", label: "Alluvial (నదీ ఒండ్రు)" },
];

const WATER_CHOICES = [
  { id: "borewell", label: "Borewell / Drip" },
  { id: "canal", label: "Canal Irrigation" },
  { id: "well", label: "Open Well" },
  { id: "rainfed", label: "Rainfed" },
  { id: "river", label: "River Lift" },
];

function scoreCrop(crop, form) {
  const acres = Math.max(0.5, Number(form.acres) || 1);
  const totalBudget = Math.max(0, Number(form.budget) || 0);
  const budgetPerAcre = totalBudget / acres;

  let score = 0;
  if (crop.soils.includes(form.soil)) score += 4;
  if (crop.water.includes(form.water)) score += 3;
  if (budgetPerAcre >= crop.minBudgetPerAcre) score += 2;
  else if (budgetPerAcre >= crop.minBudgetPerAcre * 0.7) score += 1;
  if (form.experience === "beginner" && crop.level === "Beginner-friendly") score += 2;
  if (form.experience === "experienced") score += 1;

  const estLow = Math.round(crop.minBudgetPerAcre * acres);
  const estHigh = Math.round(crop.maxBudgetPerAcre * acres);
  return { ...crop, score, estLow, estHigh, withinBudget: totalBudget >= estLow };
}

export default function StartFarming() {
  const navigate = useNavigate();
  const activeLoc = getSavedLocation();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [savedPlotName, setSavedPlotName] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    farmName: "My First Plot",
    acres: "2",
    soil: "loamy",
    water: "borewell",
    budget: "40000",
    experience: "beginner",
    language: localStorage.getItem("mf_lang") || "en",
  });
  const [selectedCropId, setSelectedCropId] = useState("groundnut");

  const recommendations = useMemo(() => {
    return CROP_OPTIONS.map((crop) => scoreCrop(crop, form))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [form]);

  const chosenCrop = recommendations.find((c) => c.id === selectedCropId) || recommendations[0];

  const handleSavePlan = async () => {
    setError("");
    setSaving(true);
    try {
      const todayIso = new Date().toISOString().split("T")[0];
      const baseMs = Date.now();
      const plotName = form.farmName.trim() || `${activeLoc.district} Starter Plot`;
      const simpleCropName = chosenCrop.name.split(" (")[0];

      // Persist beginner farm profile so Mana AI and Home can tailor guidance.
      const profileSnapshot = {
        farmName: plotName,
        acres: Number(form.acres) || 1,
        soil: form.soil,
        water: form.water,
        budget: Number(form.budget) || 0,
        experience: form.experience,
        language: form.language,
        district: activeLoc.district,
        state: activeLoc.state,
        selectedCrop: simpleCropName,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem("mf_farm_profile", JSON.stringify(profileSnapshot));
      localStorage.setItem("mf_lang", form.language);

      let plotId = Date.now();
      let fromCloud = false;

      if (api.isConfigured() && localStorage.getItem("mf_token")) {
        try {
          const validSoil = ["loamy", "clay", "black", "sandy", "alluvial", "other"].includes(form.soil)
            ? form.soil
            : "other";
          const res = await api.createFarm({
            name: plotName,
            landSizeAcres: Number(form.acres) || 1,
            soilType: validSoil,
            waterSource: form.water,
            location: { district: activeLoc.district, state: activeLoc.state },
            crops: [{ cropName: simpleCropName, status: "planned" }],
          });
          if (res?.farm?._id) {
            plotId = res.farm._id;
            fromCloud = true;
          }
        } catch (err) {
          // Keep local plan saved even if the remote server is sleeping or offline.
          console.warn("Could not sync starter farm to server:", err?.message);
        }
      }

      const existingPlots = (() => {
        try { return JSON.parse(localStorage.getItem("mf_plots")) || []; } catch { return []; }
      })();

      const newPlot = {
        id: plotId,
        name: plotName,
        crop: simpleCropName,
        area: Number(form.acres) || 1,
        district: activeLoc.district,
        soilType: form.soil,
        waterSource: form.water,
        sowDate: todayIso,
        fromCloud,
        tasks: chosenCrop.tasks.map((t, idx) => ({
          id: idx,
          day: t.day,
          task: t.task,
          done: false,
          dueDate: new Date(baseMs + t.day * 86400000).toLocaleDateString("en-IN"),
        })),
      };

      localStorage.setItem("mf_plots", JSON.stringify([newPlot, ...existingPlots]));
      setSavedPlotName(plotName);
      setStep(3);
    } catch (err) {
      setError(err?.message || "Could not save your starter plan. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <header className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/")}
              className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] px-2.5 py-1.5 rounded-xl"
            >
              ← Home
            </button>
            <div>
              <h1 className="text-base font-display text-[#1E3D26] dark:text-white leading-tight">
                Start Farming Wizard
              </h1>
              <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">
                {activeLoc.district}, {activeLoc.state} · 3-step beginner setup
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#1E3D26] dark:text-[#E9B94E] bg-[#F2F5F0] dark:bg-[#232F27] px-3 py-1 rounded-full">
            Step {step} / 3
          </span>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-5">
        {/* Progress Bar */}
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                step >= n ? "bg-[#1E3D26] dark:bg-[#22C55E]" : "bg-[#E5E0D4] dark:bg-[#2A362E]"
              }`}
            />
          ))}
        </div>

        {/* Step 1: Land & Setup */}
        {step === 1 && (
          <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-5 md:p-6 shadow-card space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] dark:text-[#E9B94E]">
                Step 1 · Your Land & Resources
              </p>
              <h2 className="text-2xl font-display text-[#1E3D26] dark:text-white mt-1">
                Tell us about your farm
              </h2>
              <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] mt-1">
                This stays on your device (and syncs to your account when signed in) so Mana AI and your farm calendar fit your plot.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#334139] dark:text-[#D1D5DB]">Plot Name</span>
                <input
                  type="text"
                  value={form.farmName}
                  onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                  placeholder="e.g., East Field Plot"
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#334139] dark:text-[#D1D5DB]">Land Size (acres)</span>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={form.acres}
                  onChange={(e) => setForm({ ...form, acres: e.target.value })}
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#334139] dark:text-[#D1D5DB]">Soil Type</span>
                <select
                  value={form.soil}
                  onChange={(e) => setForm({ ...form, soil: e.target.value })}
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
                >
                  {SOIL_CHOICES.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#334139] dark:text-[#D1D5DB]">Water Source</span>
                <select
                  value={form.water}
                  onChange={(e) => setForm({ ...form, water: e.target.value })}
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
                >
                  {WATER_CHOICES.map((w) => (
                    <option key={w.id} value={w.id}>{w.label}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#334139] dark:text-[#D1D5DB]">Estimated Input Budget (₹)</span>
                <input
                  type="number"
                  min="5000"
                  step="1000"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#334139] dark:text-[#D1D5DB]">Experience Level</span>
                <select
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
                >
                  <option value="beginner">First-time farmer / beginner</option>
                  <option value="intermediate">1–3 seasons experience</option>
                  <option value="experienced">Experienced farmer</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-[#5B6B61]">Guidance language:</span>
                {[
                  { id: "en", label: "English" },
                  { id: "te", label: "తెలుగు" },
                  { id: "hi", label: "हिन्दी" },
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setForm({ ...form, language: l.id })}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      form.language === l.id
                        ? "bg-[#1E3D26] text-white"
                        : "bg-[#F2F5F0] dark:bg-[#141A16] text-[#334139] dark:text-[#9CA3AF]"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  setSelectedCropId(recommendations[0].id);
                  setStep(2);
                }}
                className="bg-[#1E3D26] hover:bg-[#15803D] text-white text-sm font-bold px-6 py-3 rounded-xl transition-colors"
              >
                See Matched Crops →
              </button>
            </div>
          </section>
        )}

        {/* Step 2: Matched Crops */}
        {step === 2 && (
          <section className="space-y-4">
            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-5 shadow-card">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] dark:text-[#E9B94E]">
                Step 2 · Planning Options
              </p>
              <h2 className="text-2xl font-display text-[#1E3D26] dark:text-white mt-1">
                Pick a starter crop plan
              </h2>
              <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] mt-1">
                Matched by rule-based scoring for <strong>{form.soil}</strong> soil, <strong>{form.water}</strong> water, <strong>{form.acres} acre(s)</strong>, and <strong>₹{Number(form.budget).toLocaleString("en-IN")}</strong> budget.
              </p>
              <p className="text-[11px] text-[#72551B] bg-[#FFF8E6] border border-[#F0D9A4] rounded-xl px-3 py-2 mt-3">
                Planning reference only — verify seed varieties, spacing, and input costs with your Soil Health Card or local Krishi Vigyan Kendra (KVK).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recommendations.map((crop) => {
                const active = chosenCrop.id === crop.id;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => setSelectedCropId(crop.id)}
                    className={`text-left bg-white dark:bg-[#1C241F] border-2 rounded-2xl p-4 transition-all ${
                      active
                        ? "border-[#1E3D26] dark:border-[#22C55E] shadow-card-hover"
                        : "border-[#E5E0D4] dark:border-[#2A362E] hover:border-[#86A891]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#1E3D26] dark:text-white">{crop.name}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        crop.withinBudget
                          ? "bg-[#E9F5EC] text-[#15803D]"
                          : "bg-[#FFF4E5] text-[#9A3412]"
                      }`}>
                        {crop.withinBudget ? "Within budget" : "Stretch budget"}
                      </span>
                    </div>
                    <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] mt-1.5 leading-relaxed">{crop.reason}</p>
                    <div className="mt-3 pt-3 border-t border-[#F0EBE0] dark:border-[#2A362E] flex flex-wrap gap-3 text-[11px] font-semibold text-[#334139] dark:text-[#D1D5DB]">
                      <span>⏱ ~{crop.durationDays} days</span>
                      <span>₹{crop.estLow.toLocaleString("en-IN")} – ₹{crop.estHigh.toLocaleString("en-IN")}</span>
                      <span className="text-[#15803D] dark:text-[#86EFAC]">{crop.level}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Side-by-Side Smart Crop Comparison Table */}
            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-4 overflow-x-auto">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1E3D26] dark:text-[#E9B94E] mb-2">
                Smart Crop Comparison (Water, Budget & Cycle)
              </h3>
              <table className="w-full text-left text-[11px] min-w-[460px]">
                <thead className="border-b border-[#E5E0D4] dark:border-[#2A362E] text-[#5B6B61]">
                  <tr>
                    <th className="py-2 pr-3">Crop</th>
                    <th className="py-2 pr-3">Duration</th>
                    <th className="py-2 pr-3">Est. Budget ({form.acres} ac)</th>
                    <th className="py-2 pr-3">Water Sources</th>
                    <th className="py-2">Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EBE0] dark:divide-[#2A362E]">
                  {recommendations.map((c) => (
                    <tr key={c.id} className={chosenCrop.id === c.id ? "bg-[#F2F5F0] dark:bg-[#232F27] font-bold" : ""}>
                      <td className="py-2 pr-3">{c.name}</td>
                      <td className="py-2 pr-3">~{c.durationDays}d</td>
                      <td className="py-2 pr-3">₹{c.estLow.toLocaleString("en-IN")}–₹{c.estHigh.toLocaleString("en-IN")}</td>
                      <td className="py-2 pr-3">{c.water.join(", ")}</td>
                      <td className="py-2">{c.level}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-[#DDD7C8] dark:border-[#2A362E] text-xs font-bold text-[#334139] dark:text-white"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSavePlan}
                className="bg-[#1E3D26] hover:bg-[#15803D] text-white text-sm font-bold px-6 py-3 rounded-xl disabled:opacity-50"
              >
                {saving ? "Creating Farm Plan..." : `Save "${chosenCrop.name.split(" (")[0]}" Calendar →`}
              </button>
            </div>
          </section>
        )}

        {/* Step 3: Ready */}
        {step === 3 && (
          <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-6 text-center space-y-4 shadow-card">
            <div className="w-16 h-16 rounded-2xl bg-[#E9F5EC] text-3xl flex items-center justify-center mx-auto">🌱</div>
            <h2 className="text-2xl font-display text-[#1E3D26] dark:text-white">
              Your farm plan is ready
            </h2>
            <p className="text-sm text-[#5B6B61] dark:text-[#9CA3AF] max-w-md mx-auto">
              Saved <strong>{savedPlotName}</strong> with <strong>{chosenCrop.name}</strong> ({chosenCrop.tasks.length} scheduled milestones). Mana AI will now use your land profile for context.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={() => navigate("/farm")}
                className="bg-[#1E3D26] text-white text-xs font-bold px-5 py-3 rounded-xl"
              >
                Open My Farm Calendar
              </button>
              <button
                onClick={() => navigate("/academy")}
                className="bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] border border-[#DCE4D9] dark:border-[#2A362E] text-xs font-bold px-5 py-3 rounded-xl"
              >
                Learn in Academy
              </button>
              <button
                onClick={() => navigate("/ai")}
                className="bg-[#FFF8E6] text-[#72551B] border border-[#F0D9A4] text-xs font-bold px-5 py-3 rounded-xl"
              >
                Ask Mana AI Mentor
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
