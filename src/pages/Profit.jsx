import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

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
  const navigate = useNavigate();
  const [crop, setCrop] = useState("Paddy");
  const [acres, setAcres] = useState(2);
  const [priceOverride, setPriceOverride] = useState("");
  const [qtyKg, setQtyKg] = useState("1000");
  const [offers, setOffers] = useState([
    { label: "Local APMC Mandi", pricePerKg: "42", transportCost: "800", handlingCost: "300", commission: "600" },
    { label: "Direct Wholesale Buyer", pricePerKg: "41", transportCost: "0", handlingCost: "200", commission: "0" },
  ]);
  const [compareResults, setCompareResults] = useState(null);
  const [compareErr, setCompareErr] = useState("");

  const runOfferCompare = async () => {
    setCompareErr("");
    const qty = Number(qtyKg);
    if (!Number.isFinite(qty) || qty <= 0) return setCompareErr("Enter harvest weight in kg");
    const parsedOffers = offers.map((o, idx) => ({
      label: o.label.trim() || `Offer ${idx + 1}`,
      pricePerKg: Number(o.pricePerKg),
      transportCost: Number(o.transportCost) || 0,
      handlingCost: Number(o.handlingCost) || 0,
      commission: Number(o.commission) || 0,
    }));
    if (parsedOffers.some((o) => !Number.isFinite(o.pricePerKg) || o.pricePerKg <= 0)) {
      return setCompareErr("Each offer needs a positive ₹/kg price");
    }

    if (api.isConfigured() && localStorage.getItem("mf_token")) {
      try {
        const res = await api.compareProfit({ quantityKg: qty, offers: parsedOffers });
        return setCompareResults(res.results);
      } catch {
        // Fallback deterministic client calculation below
      }
    }

    const localResults = parsedOffers
      .map((o) => {
        const grossSale = Number((qty * o.pricePerKg).toFixed(2));
        const totalExpenses = Number((o.transportCost + o.handlingCost + o.commission).toFixed(2));
        return {
          label: o.label,
          grossSale,
          totalExpenses,
          estimatedNetReturn: Number((grossSale - totalExpenses).toFixed(2)),
        };
      })
      .sort((a, b) => b.estimatedNetReturn - a.estimatedNetReturn);
    setCompareResults(localResults);
  };

  const data = CROP_DATA[crop];
  const safeAcres = Math.max(0.5, Number(acres) || 0.5);
  const totalCostPerAcre = Object.values(data.costPerAcre).reduce((a, b) => a + b, 0);
  const totalCost = totalCostPerAcre * safeAcres;
  const marketPrice = Math.max(1, Number(priceOverride) || data.pricePerQuintal);
  const revenue = data.yieldPerAcre * safeAcres * marketPrice;
  const profit = revenue - totalCost;
  const roi = ((profit / totalCost) * 100).toFixed(1);
  const profitPerAcre = profit / safeAcres;

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <div className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] px-2.5 py-1.5 rounded-xl">
            ← Home
          </button>
          <div>
            <h1 className="text-lg font-display text-[#1E3D26] dark:text-white leading-tight">Profit Calculator & Buyer Compare</h1>
            <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">Estimate crop ROI and compare net buyer offers</p>
          </div>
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

        {/* True Buyer / Mandi Net-Return Comparator */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
          <div>
            <h3 className="font-bold text-[#1C241B] text-sm font-['Manrope']">Compare Buyer & Mandi Offers</h3>
            <p className="text-[11px] text-[#5C665A]">Find which offer pays more after transport, loading, and commission.</p>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5C665A] block mb-1">Harvest Quantity (kg)</label>
            <input
              type="number"
              value={qtyKg}
              onChange={(e) => setQtyKg(e.target.value)}
              className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2 text-xs font-bold"
            />
          </div>
          {offers.map((offer, idx) => (
            <div key={idx} className="bg-[#FAF6EE] border border-[#E6DFD1] rounded-xl p-2.5 space-y-2">
              <input
                type="text"
                value={offer.label}
                onChange={(e) => setOffers((prev) => prev.map((o, i) => (i === idx ? { ...o, label: e.target.value } : o)))}
                placeholder="Buyer / Mandi Name"
                className="w-full bg-white border border-[#E6DFD1] rounded-lg px-2.5 py-1.5 text-xs font-bold"
              />
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { key: "pricePerKg", label: "₹/kg" },
                  { key: "transportCost", label: "Transport" },
                  { key: "handlingCost", label: "Handling" },
                  { key: "commission", label: "Comm." },
                ].map((f) => (
                  <div key={f.key}>
                    <span className="text-[10px] text-[#6B7280] block">{f.label}</span>
                    <input
                      type="number"
                      value={offer[f.key]}
                      onChange={(e) => setOffers((prev) => prev.map((o, i) => (i === idx ? { ...o, [f.key]: e.target.value } : o)))}
                      className="w-full bg-white border border-[#E6DFD1] rounded-lg px-2 py-1 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          {compareErr && <p className="text-xs font-semibold text-red-600">{compareErr}</p>}
          <button onClick={runOfferCompare} className="w-full bg-[#15803D] text-white text-xs font-bold py-2.5 rounded-xl">
            Calculate Best Net Return
          </button>
          {compareResults && (
            <div className="space-y-1.5 pt-1">
              {compareResults.map((r, i) => (
                <div key={i} className={`flex items-center justify-between px-3 py-2 rounded-xl border ${i === 0 ? "bg-[#F0FDF4] border-[#86EFAC]" : "bg-[#FAF6EE] border-[#E6DFD1]"}`}>
                  <div>
                    <p className="text-xs font-bold text-[#1C241B]">{i === 0 ? "🏆 " : ""}{r.label}</p>
                    <p className="text-[10px] text-[#6B7280]">Gross ₹{fmt(r.grossSale)} · Expenses ₹{fmt(r.totalExpenses)}</p>
                  </div>
                  <p className="text-sm font-extrabold text-[#15803D]">₹{fmt(r.estimatedNetReturn)}</p>
                </div>
              ))}
            </div>
          )}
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
