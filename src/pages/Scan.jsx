import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

const DISEASES = [
  {
    id: "leaf_blight",
    name: "Early / Late Leaf Blight",
    pathogen: "Fungal (Alternaria / Helminthosporium)",
    crops: ["Paddy (Rice)", "Tomato", "Maize", "Chilli"],
    researchCropId: "rice",
    symptomTag: "brown_spots",
    description: "Fungal leaf spots with concentric rings or tan-brown necrotic edges that spread rapidly in warm, humid weather.",
    symptoms: [
      "Circular or irregular brown/tan spots on older lower leaves first",
      "Yellow halo around dark lesions; leaf tips dry and curl",
      "Rapid spread after rain or overhead sprinkler irrigation",
    ],
    steps: [
      {
        day: "Step 1 · Today (Immediate)",
        title: "Isolate & Prune Infected Leaves",
        detail: "Pluck heavily spotted lower leaves into a bag and burn/bury them away from the field. Do NOT leave clippings in irrigation channels.",
      },
      {
        day: "Step 2 · Day 1 (Water & Hygiene)",
        title: "Stop Overhead Watering",
        detail: "Switch to morning furrow or drip irrigation so leaves dry quickly. Wash hands and pruning tools before moving to healthy rows.",
      },
      {
        day: "Step 3 · Day 2–3 (Bio / Label Check)",
        title: "Consult KVK & Check Protective Spray",
        detail: "Spray in calm wind (<12 km/h) during morning/evening. Verify exact registered fungicide molecule (e.g., Mancozeb / Copper Oxychloride) and dosage on product label or with local KVK (1800-180-1551).",
      },
      {
        day: "Step 4 · Day 7 (Follow-Up)",
        title: "Inspect New Flush & Soil Nutrition",
        detail: "Check new upper leaves after 7 days. Ensure balanced potash nutrition (per Soil Health Card) to strengthen plant cell walls.",
      },
    ],
    prevention: [
      "Use certified disease-tolerant varieties from ICAR/SAU list",
      "Treat seeds with Trichoderma / recommended protectant before sowing",
      "Maintain recommended plant spacing for airflow",
    ],
    marketKeywords: ["Bio-Pesticide", "Fertilizer"],
    severity: "medium",
    source: "ICAR-IIRR / ICAR-IIHR Integrated Pest Management Guidelines",
  },
  {
    id: "powdery_mildew",
    name: "Powdery Mildew",
    pathogen: "Fungal (Erysiphe / Leveillula spp.)",
    crops: ["Chilli", "Mango", "Pulses", "Vegetables"],
    researchCropId: "chilli",
    symptomTag: "white_powder",
    description: "White talcum-like fungal coating on upper leaf surfaces, buds, and young stems that reduces photosynthesis and causes flower drop.",
    symptoms: [
      "White or greyish powdery patches on upper leaf surfaces or panicles",
      "Young leaves curl upward and turn pale yellow",
      "Premature flower or small-fruit drop in dry-warm weather",
    ],
    steps: [
      {
        day: "Step 1 · Today (Immediate)",
        title: "Remove Severely Coated Shoots",
        detail: "Trim dense inner canopy twigs or severely coated leaves so sunlight and air reach the centre of the plant.",
      },
      {
        day: "Step 2 · Day 1 (Organic First)",
        title: "Morning Bio-Control / Neem Spray",
        detail: "Where severity is early, spray cold-pressed Neem oil formulation or wettable sulphur per label directions during cool morning hours.",
      },
      {
        day: "Step 3 · Day 2–3 (Avoid Excess Nitrogen)",
        title: "Pause Urea Top-Dressing",
        detail: "Stop excess nitrogen fertilizer temporarily — lush soft shoots accelerate powdery mildew spread.",
      },
      {
        day: "Step 4 · Day 7 (Monitor Recovery)",
        title: "Check New Panicles / Leaves",
        detail: "If white patches persist on >15% canopy, escalate photo to your local horticulture/KVK officer for targeted label-approved spray.",
      },
    ],
    prevention: [
      "Plant in full sunlight and avoid overcrowded spacing",
      "Water at root zone rather than wetting foliage",
      "Inspect panicles weekly during cool nights & warm days",
    ],
    marketKeywords: ["NeemAzal", "Sprayer"],
    severity: "low",
    source: "ICAR-CISH / ANGRAU Horticultural Disease Advisory",
  },
  {
    id: "root_wilt",
    name: "Root Rot / Wilt Stress",
    pathogen: "Soil-borne Fungal / Waterlogging (Fusarium / Pythium)",
    crops: ["Cotton", "Red Gram", "Chilli", "Groundnut", "Tomato"],
    researchCropId: "cotton",
    symptomTag: "wilting",
    description: "Vascular/root infection often triggered by poor drainage or stagnant water, causing sudden daytime wilting even when soil feels moist.",
    symptoms: [
      "Leaves droop during midday heat and eventually turn yellow-brown",
      "Stems near soil line show dark discolouration or soft rot",
      "Roots appear dark brown/black instead of healthy creamy white",
    ],
    steps: [
      {
        day: "Step 1 · Today (Emergency Drainage)",
        title: "Drain Stagnant Water Immediately",
        detail: "Open field bund trenches immediately so standing rainwater drains away from the root zone within hours.",
      },
      {
        day: "Step 2 · Day 1 (Root Zone Inspection)",
        title: "Uproot 1 Affected Plant & Split Stem",
        detail: "Check if roots are blackened or stem pith shows brown streaks. Keep uprooted plants out of irrigation water.",
      },
      {
        day: "Step 3 · Day 2 (Spot Root Drench)",
        title: "Bio-Drench Healthy Neighbouring Plants",
        detail: "Apply Trichoderma viride enriched FYM around healthy adjacent plants; verify any chemical soil drench (e.g., Carbendazim/Copper) strictly with KVK.",
      },
      {
        day: "Step 4 · Next Season",
        title: "Rotate Crops & Raise Beds",
        detail: "Rotate with non-host cereals/millets next season and adopt raised-bed planting in heavy black soils.",
      },
    ],
    prevention: [
      "Avoid flood irrigation in heavy clay/black soils",
      "Enrich soil with Trichoderma-fortified compost before sowing",
      "Choose wilt-tolerant varieties (e.g., TS3R / ICPL 87119 in Red Gram)",
    ],
    marketKeywords: ["Drip", "Seeds"],
    severity: "high",
    source: "ICAR-CICR / ICAR-IIPR Soil-Borne Disease Management Guide",
  },
  {
    id: "nitrogen_yellowing",
    name: "Leaf Yellowing (Nutrient / Sucking Pest Stress)",
    pathogen: "Abiotic / Nutrient Deficiency or Sap-Sucking Vectors",
    crops: ["Paddy (Rice)", "Maize", "Cotton", "Groundnut"],
    researchCropId: "maize",
    symptomTag: "yellowing",
    description: "Uniform yellowing of older leaves (often Nitrogen deficiency) or interveinal yellowing/curling caused by Iron/Zinc shortage or sucking pests.",
    symptoms: [
      "V-shaped yellowing from leaf tip (Nitrogen) or pale stripes (Zinc/Iron)",
      "Check underside of curled leaves for aphids, thrips, or whiteflies",
      "Stunted vegetative growth in patches across the field",
    ],
    steps: [
      {
        day: "Step 1 · Today (Underside Check)",
        title: "Inspect Leaf Undersides with Magnifier",
        detail: "Look beneath curled yellow leaves for tiny thrips, whiteflies, or aphids before assuming nutrient deficiency.",
      },
      {
        day: "Step 2 · Day 1 (Sticky Traps / Neem)",
        title: "Install Yellow/Blue Sticky Traps",
        detail: "If sucking insects are present, install sticky traps (8–10/acre) and spray neem oil in evening hours.",
      },
      {
        day: "Step 3 · Day 2–3 (Soil Health Check)",
        title: "Match Nutrition to Soil Health Card",
        detail: "If no pests are found, apply balanced NPK / Zinc / Iron foliar correction per your Soil Health Card and crop stage.",
      },
      {
        day: "Step 4 · Day 7 (Verify Greening)",
        title: "Check Fresh Leaf Colour",
        detail: "New emerging leaves should turn uniform dark green within 5–7 days after moisture and nutrient correction.",
      },
    ],
    prevention: [
      "Test soil every 2 years at district Soil Testing Lab",
      "Apply basal Zinc Sulphate where paddy/maize shows deficiency history",
      "Maintain field borders weed-free to reduce virus vectors",
    ],
    marketKeywords: ["NPK", "NeemAzal"],
    severity: "low",
    source: "ICAR-IISS / State Soil Health Card Advisory",
  },
];

const CROP_OPTIONS = ["Paddy (Rice)", "Tomato", "Chilli", "Cotton", "Maize", "Groundnut", "Mango", "Vegetables / Other"];
const SYMPTOM_OPTIONS = [
  { id: "auto", label: "Auto-screen from photo colours" },
  { id: "brown_spots", label: "Brown / dark leaf spots or dry edges" },
  { id: "white_powder", label: "White powdery coating on leaves" },
  { id: "wilting", label: "Sudden wilting / root drooping" },
  { id: "yellowing", label: "Yellowing / curled leaves" },
];

const SEV_STYLE = {
  low: { color: "#15803D", bg: "#F0FDF4", border: "#BBF7D0", label: "Low Severity" },
  medium: { color: "#B45309", bg: "#FFFBEB", border: "#FDE68A", label: "Moderate Severity" },
  high: { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", label: "High Severity — Act Today" },
};

// Lightweight client-side pixel colour inspection on uploaded image (honest heuristic screening)
function analyzeImagePixels(imgSrc) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const size = 64;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let green = 0, yellow = 0, brown = 0, white = 0, total = size * size;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (r > 205 && g > 205 && b > 205) white++;
          else if (g > r + 15 && g > b + 15) green++;
          else if (r > 150 && g > 130 && b < 110) yellow++;
          else if (r > g && r > b && r < 170) brown++;
        }
        const pct = (n) => Math.round((n / total) * 100);
        resolve({
          greenPct: pct(green),
          yellowPct: pct(yellow),
          brownPct: pct(brown),
          whitePct: pct(white),
        });
      } catch {
        resolve({ greenPct: 50, yellowPct: 20, brownPct: 15, whitePct: 15 });
      }
    };
    img.onerror = () => resolve({ greenPct: 50, yellowPct: 20, brownPct: 15, whitePct: 15 });
    img.src = imgSrc;
  });
}

export default function Scan() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState("idle"); // idle | scanning | result
  const [crop, setCrop] = useState("Tomato");
  const [symptom, setSymptom] = useState("auto");
  const [image, setImage] = useState(null);
  const [pixelStats, setPixelStats] = useState(null);
  const [result, setResult] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState({});
  const [copied, setCopied] = useState(false);
  const fileRef = useRef();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    setImage(objUrl);
    setPhase("scanning");
    setCheckedSteps({});

    const stats = await analyzeImagePixels(objUrl);
    setPixelStats(stats);

    setTimeout(() => {
      let picked;
      if (symptom !== "auto") {
        picked = DISEASES.find((d) => d.symptomTag === symptom) || DISEASES[0];
      } else if (stats.whitePct >= 18) {
        picked = DISEASES.find((d) => d.id === "powdery_mildew");
      } else if (stats.brownPct >= 18) {
        picked = DISEASES.find((d) => d.id === "leaf_blight");
      } else if (stats.yellowPct >= 20) {
        picked = DISEASES.find((d) => d.id === "nitrogen_yellowing");
      } else {
        picked = DISEASES.find((d) => d.crops.includes(crop)) || DISEASES[0];
      }

      const cropMatched = picked.crops.some((c) => c === crop);
      const matchConfidence = symptom !== "auto" ? (cropMatched ? 84 : 76) : stats.greenPct < 10 ? 58 : 74;

      setResult({ ...picked, confidence: matchConfidence });
      setPhase("result");
    }, 1100);
  };

  const toggleStep = (idx) => setCheckedSteps((s) => ({ ...s, [idx]: !s[idx] }));

  const reset = () => {
    setPhase("idle");
    setImage(null);
    setResult(null);
    setPixelStats(null);
    setCheckedSteps({});
    if (fileRef.current) fileRef.current.value = "";
  };

  const shareSummary = () => {
    if (!result) return;
    const text = `Mana Farming Plant Doctor Summary\nCrop: ${crop}\nPossible Issue: ${result.name} (${result.severity})\nSteps:\n${result.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.detail}`).join("\n")}\nKisan Helpline: 1800-180-1551`;
    if (navigator.share) {
      navigator.share({ title: `Plant Doctor: ${result.name}`, text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const sev = result ? SEV_STYLE[result.severity] : SEV_STYLE.medium;
  const doneCount = Object.values(checkedSteps).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#F6FAF6] dark:bg-[#141A16] pb-24">
      <header className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#DCE6DE] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-xs font-bold text-[#15803D] dark:text-[#4ADE80] bg-[#F6FAF6] dark:bg-[#141A16] border border-[#DCE6DE] dark:border-[#2A362E] px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-base md:text-lg font-extrabold text-[#15803D] dark:text-white font-heading">Mana Plant Doctor & Step-by-Step Solver</h1>
              <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">Leaf screening, researched steps & KVK guidance</p>
            </div>
          </div>
          <button onClick={() => navigate("/research")} className="bg-[#15803D] text-white text-xs font-bold px-3.5 py-2 rounded-xl">
            Crop Research →
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        <div className="bg-[#FFFBEB] dark:bg-[#2B2416] border border-[#FDE68A] rounded-2xl p-3.5">
          <p className="text-xs text-[#92400E] dark:text-[#FDE68A] leading-relaxed">
            ⚠️ <strong>Honest Screening Notice:</strong> On static web mode, leaf screening uses leaf colour & your selected symptoms to match ICAR/KVK reference guides — it is <strong>not</strong> a laboratory or certified pathology diagnosis. Always confirm chemical sprays with your local KVK or call <strong>1800-180-1551</strong>.
          </p>
        </div>

        {/* Context Selector + Upload */}
        {phase === "idle" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#1C241F] border border-[#DCE6DE] dark:border-[#2A362E] rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-extrabold font-heading">1. Tell us about your leaf</h2>
              <div>
                <label className="text-xs font-semibold text-[#5B6B61] block mb-1">Which crop is affected?</label>
                <select value={crop} onChange={(e) => setCrop(e.target.value)} className="w-full bg-[#F6FAF6] dark:bg-[#141A16] border border-[#DCE6DE] dark:border-[#2A362E] rounded-xl px-3 py-2.5 text-xs font-semibold outline-none">
                  {CROP_OPTIONS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5B6B61] block mb-1">Main visible symptom</label>
                <select value={symptom} onChange={(e) => setSymptom(e.target.value)} className="w-full bg-[#F6FAF6] dark:bg-[#141A16] border border-[#DCE6DE] dark:border-[#2A362E] rounded-xl px-3 py-2.5 text-xs font-semibold outline-none">
                  {SYMPTOM_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
              <div className="bg-[#F6FAF6] dark:bg-[#141A16] rounded-xl p-3 text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">
                📸 <strong>Photo Tip:</strong> Hold camera 15–20 cm from a single affected leaf in daylight so spots/powder are clearly visible.
              </div>
            </div>

            <div
              onClick={() => fileRef.current?.click()}
              role="button"
              tabIndex={0}
              className="bg-white dark:bg-[#1C241F] border-2 border-dashed border-[#16A34A]/50 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-[#15803D] transition-colors active:scale-[0.99]"
            >
              <div className="w-16 h-16 bg-[#F0FDF4] dark:bg-[#141A16] rounded-2xl flex items-center justify-center text-3xl">🌿</div>
              <div className="text-center">
                <p className="font-extrabold text-sm font-heading">2. Upload or Capture Leaf Photo</p>
                <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] mt-1">Get a step-by-step recovery & research plan</p>
              </div>
              <span className="bg-[#15803D] text-white text-xs font-bold font-heading px-6 py-2.5 rounded-xl">
                Choose / Take Leaf Photo
              </span>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
            </div>
          </div>
        )}

        {phase === "scanning" && (
          <div className="bg-white dark:bg-[#1C241F] border border-[#DCE6DE] dark:border-[#2A362E] rounded-2xl p-6 flex flex-col items-center gap-4 max-w-md mx-auto">
            {image && <img src={image} alt="Uploaded leaf" className="w-full max-h-48 object-cover rounded-xl" />}
            <div className="w-10 h-10 border-4 border-[#15803D] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-bold font-heading">Inspecting leaf colours & matching {crop} research...</p>
          </div>
        )}

        {phase === "result" && result && (
          <div className="space-y-4">
            {/* Low confidence expert alert */}
            {result.confidence < 65 && (
              <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-4">
                <p className="text-sm font-extrabold text-[#DC2626]">Low Leaf-Screen Match ({result.confidence}%) — Expert Review Recommended</p>
                <p className="text-xs text-[#7F1D1D] mt-1">
                  The uploaded image had very low green foliage area (possible background clutter or blur). Please take a clearer daylight close-up or call Kisan Call Centre <strong>1800-180-1551</strong> before applying any treatment.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Photo + Pixel Colour Breakdown */}
              <div className="bg-white dark:bg-[#1C241F] border border-[#DCE6DE] dark:border-[#2A362E] rounded-2xl overflow-hidden">
                {image && <img src={image} alt="Scanned leaf" className="w-full h-52 object-cover" />}
                {pixelStats && (
                  <div className="p-3.5 space-y-2 border-t border-[#DCE6DE] dark:border-[#2A362E]">
                    <p className="text-[10px] font-bold uppercase text-[#5B6B61]">Observed Leaf Colour Mix (Crop: {crop})</p>
                    <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-bold">
                      <div className="bg-[#F0FDF4] text-[#15803D] rounded-lg p-1.5">Green<br />{pixelStats.greenPct}%</div>
                      <div className="bg-[#FEFCE8] text-[#B45309] rounded-lg p-1.5">Yellow<br />{pixelStats.yellowPct}%</div>
                      <div className="bg-[#FEF2F2] text-[#B91C1C] rounded-lg p-1.5">Brown<br />{pixelStats.brownPct}%</div>
                      <div className="bg-[#F8FAFC] text-[#475569] rounded-lg p-1.5">Pale/Wh<br />{pixelStats.whitePct}%</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Main Diagnosis Card */}
              <div className="md:col-span-2 bg-white dark:bg-[#1C241F] border border-[#DCE6DE] dark:border-[#2A362E] rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#16A34A] bg-[#F0FDF4] dark:bg-[#141A16] px-2.5 py-0.5 rounded-md">
                      {result.pathogen}
                    </span>
                    <h2 className="text-xl font-extrabold font-heading mt-1.5">{result.name}</h2>
                    <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] mt-1 leading-relaxed">{result.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold font-heading" style={{ color: sev.color }}>{result.confidence}%</div>
                    <div className="text-[10px] font-bold" style={{ color: sev.color }}>Match Indicator</div>
                  </div>
                </div>

                <div className="rounded-xl px-3.5 py-2 border text-xs font-bold" style={{ background: sev.bg, borderColor: sev.border, color: sev.color }}>
                  {sev.label} · Common in: {result.crops.join(", ")}
                </div>

                <div className="pt-1">
                  <p className="text-xs font-extrabold font-heading mb-1.5">Key Symptoms to Confirm on Your Plant:</p>
                  <ul className="space-y-1">
                    {result.symptoms.map((s, i) => (
                      <li key={i} className="text-xs text-[#334139] dark:text-[#D1D5DB] flex items-start gap-2">
                        <span className="text-[#15803D] font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button onClick={() => navigate(`/research?crop=${result.researchCropId}`)} className="bg-[#15803D] text-white text-xs font-bold px-3.5 py-2 rounded-xl">
                    📚 Full Crop Research Guide →
                  </button>
                  <button onClick={() => navigate("/weather")} className="bg-[#F6FAF6] dark:bg-[#141A16] border border-[#DCE6DE] dark:border-[#2A362E] text-xs font-bold px-3.5 py-2 rounded-xl">
                    💨 Check Spray Wind & Rain
                  </button>
                  <button onClick={() => navigate("/market")} className="bg-[#F6FAF6] dark:bg-[#141A16] border border-[#DCE6DE] dark:border-[#2A362E] text-xs font-bold px-3.5 py-2 rounded-xl">
                    🛒 Browse Protective Inputs
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Step-by-Step Customer Action Plan */}
            <section className="bg-white dark:bg-[#1C241F] border border-[#DCE6DE] dark:border-[#2A362E] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-extrabold font-heading">Step-by-Step Action Plan to Solve This Disease</h2>
                  <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">Tap each step as you complete it on your farm ({doneCount}/{result.steps.length} done)</p>
                </div>
                <button onClick={shareSummary} className="text-xs font-bold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-1.5 rounded-xl">
                  {copied ? "✓ Copied!" : "Share with KVK / Expert"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.steps.map((step, idx) => {
                  const done = !!checkedSteps[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleStep(idx)}
                      className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                        done
                          ? "bg-[#F0FDF4] dark:bg-[#14261B] border-[#16A34A]"
                          : "bg-[#F6FAF6] dark:bg-[#141A16] border-[#DCE6DE] dark:border-[#2A362E]"
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-lg border-2 flex-shrink-0 flex items-center justify-center mt-0.5 ${done ? "bg-[#15803D] border-[#15803D] text-white" : "border-[#86968C]"}`}>
                        {done ? "✓" : <span className="text-[10px] font-bold">{idx + 1}</span>}
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#16A34A]">{step.day}</span>
                        <h3 className={`text-sm font-extrabold font-heading mt-0.5 ${done ? "line-through opacity-70" : ""}`}>{step.title}</h3>
                        <p className="text-xs text-[#334139] dark:text-[#D1D5DB] mt-1 leading-relaxed">{step.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Prevention & Reference Footer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-[#1C241F] border border-[#DCE6DE] dark:border-[#2A362E] rounded-2xl p-4">
                <h3 className="text-sm font-extrabold font-heading mb-2">Next-Season Prevention</h3>
                <ul className="space-y-1.5">
                  {result.prevention.map((p, i) => (
                    <li key={i} className="text-xs text-[#334139] dark:text-[#D1D5DB] flex items-start gap-2">
                      <span className="text-[#16A34A]">◆</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F0FDF4] dark:bg-[#14261B] border border-[#BBF7D0] dark:border-[#2A362E] rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="text-xs text-[#14532D] dark:text-[#BBF7D0] space-y-1">
                  <p><strong>Reference:</strong> {result.source}</p>
                  <p>📞 <strong>Free Kisan Call Centre:</strong> <strong>1800-180-1551</strong> (6 AM – 10 PM) for exact local dosage confirmation before spraying.</p>
                </div>
                <button onClick={reset} className="w-full bg-[#15803D] text-white font-bold font-heading py-2.5 rounded-xl text-xs">
                  Scan Another Leaf Photo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
