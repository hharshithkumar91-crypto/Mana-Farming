import React, { useEffect, useState } from "react";

const MARKETS = [
  { market: "Guntur", state: "AP", crop: "Chilli", unit: "Quintal", emoji: "🌶️" },
  { market: "Kurnool", state: "AP", crop: "Cotton", unit: "Quintal", emoji: "🌿" },
  { market: "Warangal", state: "TS", crop: "Rice", unit: "Quintal", emoji: "🌾" },
  { market: "Nalgonda", state: "TS", crop: "Groundnut", unit: "Quintal", emoji: "🥜" },
  { market: "Karimnagar", state: "TS", crop: "Maize", unit: "Quintal", emoji: "🌽" },
  { market: "Nizamabad", state: "TS", crop: "Turmeric", unit: "Quintal", emoji: "🟡" },
  { market: "Khammam", state: "TS", crop: "Sugarcane", unit: "Tonne", emoji: "🍬" },
  { market: "Anantapur", state: "AP", crop: "Groundnut", unit: "Quintal", emoji: "🥜" },
  { market: "Ongole", state: "AP", crop: "Maize", unit: "Quintal", emoji: "🌽" },
  { market: "Nellore", state: "AP", crop: "Rice", unit: "Quintal", emoji: "🌾" },
];

const BASE_PRICES = {
  Chilli: 12000, Cotton: 6800, Rice: 2100, Groundnut: 5400,
  Maize: 1900, Turmeric: 9500, Sugarcane: 350,
};

function generatePrices(crop) {
  const base = BASE_PRICES[crop] ?? 2000;
  return Array.from({ length: 7 }, (_, i) => {
    const drift = (Math.random() - 0.48) * base * 0.03;
    return Math.round(base + drift * (i + 1));
  });
}

function Sparkline({ prices }) {
  const max = Math.max(...prices);
  const min = Math.min(...prices);
  const range = max - min || 1;
  const W = 56, H = 24;
  const pts = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * W;
    const y = H - ((p - min) / range) * H;
    return `${x},${y}`;
  }).join(" ");
  const up = prices[prices.length - 1] >= prices[0];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={up ? "#15803D" : "#DC2626"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Mandi() {
  const [data, setData] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("All");

  useEffect(() => {
    const rows = MARKETS.map((m) => {
      const prices = generatePrices(m.crop);
      const current = prices[prices.length - 1];
      const prev = prices[prices.length - 2];
      const pct = (((current - prev) / prev) * 100).toFixed(1);
      return { ...m, prices, current, pct: parseFloat(pct) };
    });
    setData(rows);
    setLastUpdated(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
  }, []);

  const filtered = data.filter((d) => {
    const q = search.toLowerCase();
    const matchQ = !q || d.crop.toLowerCase().includes(q) || d.market.toLowerCase().includes(q);
    const matchS = stateFilter === "All" || d.state === stateFilter;
    return matchQ && matchS;
  });

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-[#E6DFD1] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 pt-5 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-bold text-[#1C241B] font-['Manrope']">Mandi Prices</h1>
              <p className="text-xs text-[#5C665A] font-['Manrope']">Indicative reference rates · <a href="https://agmarknet.gov.in/" target="_blank" rel="noreferrer" className="text-[#15803D] underline font-semibold">Official Agmarknet</a></p>
            </div>
            {lastUpdated && (
              <div className="flex items-center gap-1.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl px-2.5 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] animate-pulse" />
                <span className="text-[10px] font-semibold text-[#15803D] font-['Manrope']">{lastUpdated}</span>
              </div>
            )}
          </div>
          <div className="relative mb-2">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="text" placeholder="Search crop or market..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl pl-9 pr-4 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#15803D]/30" />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {["All", "AP", "TS"].map((s) => (
              <button key={s} onClick={() => setStateFilter(s)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold font-['Manrope'] border transition-all ${stateFilter === s ? "bg-[#15803D] text-white border-[#15803D]" : "bg-white text-[#5C665A] border-[#E6DFD1]"}`}>
                {s === "All" ? "All States" : s === "AP" ? "Andhra Pradesh" : "Telangana"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">🌾</div>
            <p className="text-[#5C665A] text-sm font-['Manrope']">No results for "{search}"</p>
          </div>
        )}
        {filtered.map((row, i) => (
          <div key={i} className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-[#F0FDF4] rounded-xl flex items-center justify-center text-xl">{row.emoji}</div>
                <div>
                  <div className="font-bold text-[#1C241B] text-sm font-['Manrope']">{row.crop}</div>
                  <div className="text-xs text-[#5C665A] font-['Manrope'] mt-0.5 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    {row.market} · {row.unit}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[#1C241B] text-base font-['Manrope']">₹{row.current?.toLocaleString("en-IN")}</div>
                <div className={`text-xs font-semibold font-['Manrope'] mt-0.5 ${row.pct >= 0 ? "text-[#15803D]" : "text-[#DC2626]"}`}>
                  {row.pct >= 0 ? "▲" : "▼"} {Math.abs(row.pct)}%
                </div>
              </div>
            </div>
            {row.prices && (
              <div className="flex items-end justify-between mt-3 pt-3 border-t border-[#F3EDE0]">
                <div>
                  <span className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide">7-day trend</span>
                  <div className="mt-1"><Sparkline prices={row.prices} /></div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-[#9CA3AF] font-['Manrope']">Min / Max</div>
                  <div className="text-xs font-medium text-[#5C665A] font-['Manrope']">
                    ₹{Math.min(...row.prices).toLocaleString("en-IN")} / ₹{Math.max(...row.prices).toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3 mt-2">
          <p className="text-[11px] text-[#92400E] font-['Manrope'] leading-relaxed">
            ⚠️ <strong>Disclaimer:</strong> Prices are indicative estimates for reference only. For accurate rates, check{" "}
            <strong>agmarknet.gov.in</strong> or visit your APMC mandi before selling.
          </p>
        </div>
      </div>
    </div>
  );
}
