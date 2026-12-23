import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const CROPS = {
  Paddy: {
    seasons: ["Kharif (Jun–Nov)", "Rabi (Nov–Apr)"],
    soil: ["Clay loam", "Silty loam"],
    districts: ["Warangal", "Nellore", "Khammam", "East Godavari", "Krishna"],
    water: "High",
    msp: "₹2,183/quintal (2024–25)",
    tips: ["Transplanting at 21 days gives best yield", "Apply zinc sulphate at transplanting"],
  },
  Cotton: {
    seasons: ["Kharif (May–Nov)"],
    soil: ["Black cotton soil", "Red sandy loam"],
    districts: ["Guntur", "Kurnool", "Warangal", "Adilabad"],
    water: "Medium",
    msp: "₹7,121/quintal (2024–25)",
    tips: ["Bt cotton resistant to bollworm", "Spray neem at 45, 60, 75 days"],
  },
  Chilli: {
    seasons: ["Kharif (Jun–Sep)", "Rabi (Oct–Jan)"],
    soil: ["Sandy loam", "Red sandy"],
    districts: ["Guntur", "Khammam", "Warangal"],
    water: "Medium",
    msp: "Market price — check agmarknet.gov.in",
    tips: ["LCA 334 is high-yielding variety", "Drip irrigation saves 40% water"],
  },
  Groundnut: {
    seasons: ["Kharif (Jun–Sep)", "Rabi (Nov–Feb)"],
    soil: ["Sandy loam", "Red loam"],
    districts: ["Anantapur", "Kurnool", "Nalgonda"],
    water: "Low–Medium",
    msp: "₹6,783/quintal (2024–25)",
    tips: ["Gypsum application at pegging stage", "Treat seed with Trichoderma before sowing"],
  },
  Maize: {
    seasons: ["Kharif (Jun–Sep)", "Rabi (Oct–Feb)"],
    soil: ["Loam", "Sandy loam"],
    districts: ["Karimnagar", "Nalgonda", "Medak", "Prakasam"],
    water: "Medium",
    msp: "₹2,090/quintal (2024–25)",
    tips: ["Top-dress urea at knee-high stage", "Harvest when husk turns straw colour"],
  },
  Turmeric: {
    seasons: ["Kharif (Apr–Jan)"],
    soil: ["Sandy loam", "Clay loam"],
    districts: ["Nizamabad", "Warangal", "Nalgonda"],
    water: "High",
    msp: "Market price — check agmarknet.gov.in",
    tips: ["Mulch with paddy straw to retain moisture", "Cure rhizomes for 7 days before sale"],
  },
};

const SOIL_TYPES = ["Clay loam", "Silty loam", "Sandy loam", "Red sandy", "Black cotton soil", "Red loam", "Loam", "Red sandy loam"];
const SEASONS = ["Kharif (Jun–Nov)", "Rabi (Nov–Apr)", "Kharif (May–Nov)", "Zaid (Feb–May)"];
const DISTRICTS = [...new Set(Object.values(CROPS).flatMap((c) => c.districts))].sort();

function ScoreBar({ value, max = 10 }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="h-1.5 bg-[#F3EDE0] rounded-full overflow-hidden">
      <div className="h-full bg-[#15803D] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function Advisor() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ soil: "", season: "", district: "" });
  const [results, setResults] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const handleAnalyse = () => {
    if (!form.soil && !form.season && !form.district) return;
    const scored = Object.entries(CROPS).map(([name, data]) => {
      let score = 0;
      if (form.soil && data.soil.some((s) => s.toLowerCase().includes(form.soil.toLowerCase().split(" ")[0]))) score += 4;
      if (form.season && data.seasons.some((s) => s.includes(form.season.split(" ")[0]))) score += 3;
      if (form.district && data.districts.includes(form.district)) score += 3;
      if (!form.soil && !form.season) score += 2;
      return { name, data, score };
    }).sort((a, b) => b.score - a.score);
    setResults(scored);
    setExpanded(scored[0]?.name || null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <div className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] px-2.5 py-1.5 rounded-xl">
            ← Home
          </button>
          <div>
            <h1 className="text-lg font-display text-[#1E3D26] dark:text-white leading-tight">Crop Advisor</h1>
            <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">Personalised regional crop recommendations</p>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* Form */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-[#1C241B] text-sm font-['Manrope']">Tell us about your farm</h2>
          <div>
            <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Soil Type</label>
            <select value={form.soil} onChange={(e) => setForm((f) => ({ ...f, soil: e.target.value }))}
              className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#15803D]/30">
              <option value="">Select soil type</option>
              {SOIL_TYPES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Season</label>
            <select value={form.season} onChange={(e) => setForm((f) => ({ ...f, season: e.target.value }))}
              className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#15803D]/30">
              <option value="">Select season</option>
              {SEASONS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">District</label>
            <select value={form.district} onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
              className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#15803D]/30">
              <option value="">Select district (optional)</option>
              {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <button onClick={handleAnalyse}
            className="w-full bg-[#15803D] text-white font-bold font-['Manrope'] py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
            Get Recommendations
          </button>
        </div>

        {/* Results */}
        {results && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#1C241B] font-['Manrope'] px-1">
              Recommended crops {form.district ? `for ${form.district}` : ""}
            </h2>
            {results.map(({ name, data, score }, i) => (
              <div key={name} className="bg-white border border-[#E6DFD1] rounded-2xl overflow-hidden">
                <button
                  onClick={() => setExpanded(expanded === name ? null : name)}
                  className="w-full px-4 py-3.5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold font-['Manrope'] ${i === 0 ? "bg-[#D97706] text-white" : "bg-[#F3EDE0] text-[#5C665A]"}`}>
                      #{i + 1}
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-[#1C241B] text-sm font-['Manrope']">{name}</div>
                      <div className="text-[10px] text-[#9CA3AF] font-['Manrope']">MSP: {data.msp}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16">
                      <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] text-right mb-0.5">Match</div>
                      <ScoreBar value={score} />
                    </div>
                    <svg className={`w-4 h-4 text-[#9CA3AF] transition-transform ${expanded === name ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
                  </div>
                </button>
                {expanded === name && (
                  <div className="px-4 pb-4 space-y-3 border-t border-[#F3EDE0]">
                    <div className="grid grid-cols-2 gap-3 pt-3">
                      <div className="bg-[#F9F5EE] rounded-xl p-2.5">
                        <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1">Seasons</div>
                        {data.seasons.map((s, j) => <div key={j} className="text-xs text-[#1C241B] font-['Manrope']">{s}</div>)}
                      </div>
                      <div className="bg-[#F9F5EE] rounded-xl p-2.5">
                        <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1">Water Need</div>
                        <div className="text-xs text-[#1C241B] font-['Manrope']">{data.water}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1.5">Suitable Soil</div>
                      <div className="flex flex-wrap gap-1.5">
                        {data.soil.map((s, j) => (
                          <span key={j} className="bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[10px] font-semibold font-['Manrope'] px-2 py-0.5 rounded-lg">{s}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1.5">Expert Tips</div>
                      <ul className="space-y-1">
                        {data.tips.map((t, j) => (
                          <li key={j} className="flex items-start gap-2 text-xs text-[#5C665A] font-['Manrope']">
                            <span className="text-[#D97706] mt-0.5">◆</span>{t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3">
          <p className="text-[11px] text-[#92400E] font-['Manrope'] leading-relaxed">
            ⚠️ Recommendations are based on general agronomy data. Consult your local KVK or agriculture officer before sowing.
          </p>
        </div>
      </div>
    </div>
  );
}
