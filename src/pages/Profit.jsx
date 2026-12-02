import React, { useState } from "react";

const CROP_DATA = {
  Paddy: {
    emoji: "🌾",
    seasons: ["Kharif", "Rabi"],
    costPerAcre: { seeds: 1500, fertilizer: 4500, pesticide: 2000, labour: 8000, irrigation: 2500, other: 1500 },
    yieldPerAcre: 20, // quintals
    pricePerQuintal: 2183,
    msp: 2183,
  },
  Cotton: {
    emoji: "🌿",
    seasons: ["Kharif"],
    costPerAcre: { seeds: 1800, fertilizer: 5000, pesticide: 4000, labour: 9000, irrigation: 2000, other: 2000 },
    yieldPerAcre: 8,
    pricePerQuintal: 7121,
    msp: 7121,
  },
  Maize: {
    emoji: "🌽",
    seasons: ["Kharif", "Rabi"],
    costPerAcre: { seeds: 1200, fertilizer: 3500, pesticide: 1500, labour: 5000, irrigation: 2000, other: 1000 },
    yieldPerAcre: 25,
    pricePerQuintal: 2090,
    msp: 2090,
  },
  Chilli: {
    emoji: "🌶️",
    seasons: ["Kharif", "Rabi"],
    costPerAcre: { seeds: 2500, fertilizer: 6000, pesticide: 5000, labour: 15000, irrigation: 4000, other: 2500 },
    yieldPerAcre: 15,
    pricePerQuintal: 12000,
    msp: null,
  },
  Groundnut: {
    emoji: "🥜",
    seasons: ["Kharif", "Rabi"],
    costPerAcre: { seeds: 3000, fertilizer: 4000, pesticide: 2500, labour: 7000, irrigation: 1500, other: 1500 },
    yieldPerAcre: 10,
    pricePerQuintal: 6783,
    msp: 6783,
  },
  Turmeric: {
    emoji: "🟡",
    seasons: ["Kharif"],
    costPerAcre: { seeds: 8000, fertilizer: 5000, pesticide: 2000, labour: 12000, irrigation: 3000, other: 2000 },
    yieldPerAcre: 20,
    pricePerQuintal: 9500,
    msp: null,
  },
};

const COST_LABELS = { seeds: "Seeds", fertilizer: "Fertilizer", pesticide: "Pesticide", labour: "Labour", irrigation: "Irrigation", other: "Other" };
const COST_COLORS = { seeds: "#15803D", fertilizer: "#D97706", pesticide: "#DC2626", labour: "#1D4ED8", irrigation: "#0891B2", other: "#7C3AED" };

function fmt(n) { return n?.toLocaleString("en-IN") || "0"; }

export default function Profit() {
  const [crop, setCrop] = useState("Paddy");
  const [acres, setAcres] = useState(2);
  const [priceOverride, setPriceOverride] = useState("");

  const data = CROP_DATA[crop];
  const totalCostPerAcre = Object.values(data.costPerAcre).reduce((a, b) => a + b, 0);
  const totalCost = totalCostPerAcre * acres;
  const marketPrice = priceOverride ? parseFloat(priceOverride) : data.pricePerQuintal;
  const revenue = data.yieldPerAcre * acres * marketPrice;
  const profit = revenue - totalCost;
  const roi = ((profit / totalCost) * 100).toFixed(1);
  const profitPerAcre = profit / acres;

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24">
      <div className="bg-white border-b border-[#E6DFD1] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-lg font-bold text-[#1C241B] font-['Manrope']">Profit Calculator</h1>
          <p className="text-xs text-[#5C665A] font-['Manrope']">Estimate your crop profit before sowing</p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* Crop selector */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-[#1C241B] text-sm font-['Manrope']">Select Crop & Input Details</h2>
          <div>
            <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Crop</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(CROP_DATA).map(([name, d]) => (
                <button key={name} onClick={() => { setCrop(name); setPriceOverride(""); }}
                  className={`flex flex-col items-center py-2.5 px-1 rounded-xl border text-center transition-all ${crop === name ? "bg-[#15803D] border-[#15803D] text-white" : "bg-[#F9F5EE] border-[#E6DFD1] text-[#5C665A]"}`}>
                  <span className="text-xl mb-0.5">{d.emoji}</span>
                  <span className="text-[10px] font-bold font-['Manrope']">{name}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Area (acres)</label>
            <div className="flex items-center gap-3">
              <button onClick={() => setAcres((a) => Math.max(0.5, a - 0.5))}
                className="w-10 h-10 bg-[#F3EDE0] rounded-xl flex items-center justify-center text-[#15803D] font-bold text-lg">−</button>
              <input type="number" value={acres} min={0.5} max={100} step={0.5}
                onChange={(e) => setAcres(parseFloat(e.target.value) || 1)}
                className="flex-1 bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl py-2.5 text-center text-sm font-bold text-[#1C241B] font-['Manrope'] outline-none" />
              <button onClick={() => setAcres((a) => Math.min(100, a + 0.5))}
                className="w-10 h-10 bg-[#15803D] rounded-xl flex items-center justify-center text-white font-bold text-lg">+</button>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">
              Market Price (₹/quintal) <span className="text-[#9CA3AF] font-normal">— override default ₹{data.pricePerQuintal}</span>
            </label>
            <input type="number" placeholder={`Default: ₹${data.pricePerQuintal}`} value={priceOverride}
              onChange={(e) => setPriceOverride(e.target.value)}
              className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#15803D]/30" />
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
            <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1">Total Cost</div>
            <div className="text-xl font-bold text-[#DC2626] font-['Manrope']">₹{fmt(totalCost)}</div>
            <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] mt-0.5">₹{fmt(totalCostPerAcre)}/acre</div>
          </div>
          <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
            <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1">Expected Revenue</div>
            <div className="text-xl font-bold text-[#15803D] font-['Manrope']">₹{fmt(revenue)}</div>
            <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] mt-0.5">{data.yieldPerAcre * acres} qtls × ₹{fmt(marketPrice)}</div>
          </div>
          <div className={`col-span-2 rounded-2xl p-4 border ${profit >= 0 ? "bg-[#F0FDF4] border-[#BBF7D0]" : "bg-[#FEF2F2] border-[#FECACA]"}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-['Manrope'] uppercase tracking-wide mb-1" style={{ color: profit >= 0 ? "#15803D" : "#DC2626" }}>
                  {profit >= 0 ? "Net Profit" : "Net Loss"}
                </div>
                <div className="text-2xl font-bold font-['Manrope']" style={{ color: profit >= 0 ? "#15803D" : "#DC2626" }}>
                  {profit >= 0 ? "+" : ""}₹{fmt(Math.abs(profit))}
                </div>
                <div className="text-[10px] font-['Manrope'] mt-0.5" style={{ color: profit >= 0 ? "#15803D" : "#DC2626" }}>
                  ₹{fmt(Math.abs(profitPerAcre))}/acre
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] mb-1">ROI</div>
                <div className="text-3xl font-bold font-['Manrope']" style={{ color: profit >= 0 ? "#15803D" : "#DC2626" }}>
                  {roi}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cost breakdown */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
          <h3 className="font-bold text-[#1C241B] text-sm font-['Manrope'] mb-3">Cost Breakdown (per acre)</h3>
          <div className="space-y-2.5">
            {Object.entries(data.costPerAcre).map(([key, val]) => {
              const pct = ((val / totalCostPerAcre) * 100).toFixed(0);
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[#5C665A] font-['Manrope']">{COST_LABELS[key]}</span>
                    <span className="text-xs font-semibold text-[#1C241B] font-['Manrope']">₹{fmt(val)} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-[#F3EDE0] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: COST_COLORS[key] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Comparison */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
          <h3 className="font-bold text-[#1C241B] text-sm font-['Manrope'] mb-3">Compare All Crops (per acre)</h3>
          <div className="space-y-2">
            {Object.entries(CROP_DATA).map(([name, d]) => {
              const c = Object.values(d.costPerAcre).reduce((a, b) => a + b, 0);
              const r = d.yieldPerAcre * d.pricePerQuintal;
              const p = r - c;
              return (
                <div key={name} className={`flex items-center justify-between py-2 px-3 rounded-xl ${name === crop ? "bg-[#F0FDF4] border border-[#BBF7D0]" : ""}`}>
                  <div className="flex items-center gap-2">
                    <span>{d.emoji}</span>
                    <span className="text-xs font-semibold text-[#1C241B] font-['Manrope']">{name}</span>
                  </div>
                  <span className={`text-xs font-bold font-['Manrope'] ${p >= 0 ? "text-[#15803D]" : "text-[#DC2626]"}`}>
                    {p >= 0 ? "+" : ""}₹{fmt(p)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3">
          <p className="text-[11px] text-[#92400E] font-['Manrope'] leading-relaxed">
            ⚠️ Estimates based on typical AP/Telangana averages. Actual yields and prices vary by season, variety and market. Use for planning only.
          </p>
        </div>
      </div>
    </div>
  );
}
