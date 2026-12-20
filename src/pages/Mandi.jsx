import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

const REFERENCE_MANDIS = [
  { market: "Guntur", state: "AP", crop: "Chilli", variety: "Teja / 334", unit: "Quintal", refPrice: 12000, emoji: "🌶️", note: "Reference market range only" },
  { market: "Kurnool", state: "AP", crop: "Cotton", variety: "MCU-5", unit: "Quintal", refPrice: 7121, emoji: "🌿", note: "MSP Medium/Long Staple reference" },
  { market: "Warangal", state: "TS", crop: "Paddy (Common)", variety: "Grade-A", unit: "Quintal", refPrice: 2300, emoji: "🌾", note: "Kharif MSP reference" },
  { market: "Nalgonda", state: "TS", crop: "Groundnut", variety: "Pod", unit: "Quintal", refPrice: 6783, emoji: "🥜", note: "Kharif MSP reference" },
  { market: "Karimnagar", state: "TS", crop: "Maize", variety: "Yellow", unit: "Quintal", refPrice: 2225, emoji: "🌽", note: "Kharif MSP reference" },
  { market: "Nizamabad", state: "TS", crop: "Turmeric", variety: "Finger", unit: "Quintal", refPrice: 9500, emoji: "🟡", note: "Indicative mandi benchmark" },
  { market: "Khammam", state: "TS", crop: "Sugarcane", variety: "FRP", unit: "Tonne", refPrice: 3400, emoji: "🍬", note: "Central FRP reference" },
  { market: "Anantapur", state: "AP", crop: "Groundnut", variety: "Pods", unit: "Quintal", refPrice: 6783, emoji: "🥜", note: "Kharif MSP reference" },
  { market: "Ongole", state: "AP", crop: "Maize", unit: "Quintal", variety: "Dry", refPrice: 2225, emoji: "🌽", note: "Kharif MSP reference" },
  { market: "Nellore", state: "AP", crop: "Paddy (BPT-5204)", variety: "Fine", unit: "Quintal", refPrice: 2320, emoji: "🌾", note: "Grade-A MSP reference" },
];

export default function Mandi() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [liveStatus, setLiveStatus] = useState("checking"); // live | unavailable
  const [statusReason, setStatusReason] = useState("");
  const [sourceMeta, setSourceMeta] = useState({ source: "Static MSP & Indicative Reference Baseline", fetchedAt: null });
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("All");

  useEffect(() => {
    let active = true;
    if (!api.isConfigured()) {
      setLiveStatus("unavailable");
      setStatusReason("Live Agmarknet feed requires the backend API URL.");
      setRecords(REFERENCE_MANDIS);
      return;
    }

    api
      .getPrices({ limit: 30 })
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res?.records) && res.records.length > 0) {
          setRecords(
            res.records.map((r) => ({
              market: r.market || r.district || "Mandi",
              state: r.state || "",
              crop: r.commodity || "Crop",
              variety: r.variety || "",
              unit: "Quintal",
              refPrice: r.modalPrice || r.maxPrice || r.minPrice || 0,
              minPrice: r.minPrice,
              maxPrice: r.maxPrice,
              arrivalDate: r.arrivalDate,
              emoji: "🌾",
              isLive: true,
            }))
          );
          setSourceMeta({ source: res.source || "Agmarknet / data.gov.in", fetchedAt: res.fetchedAt || null });
          setLiveStatus("live");
        } else {
          setLiveStatus("unavailable");
          setStatusReason("No live Agmarknet records returned right now.");
          setRecords(REFERENCE_MANDIS);
        }
      })
      .catch((err) => {
        if (!active) return;
        setLiveStatus("unavailable");
        setStatusReason(err?.message || "Verified live mandi feed is not configured yet.");
        setRecords(REFERENCE_MANDIS);
      });

    return () => { active = false; };
  }, []);

  const filtered = records.filter((d) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || d.crop.toLowerCase().includes(q) || d.market.toLowerCase().includes(q) || (d.state || "").toLowerCase().includes(q);
    const matchS =
      stateFilter === "All" ||
      (stateFilter === "AP" && (d.state === "AP" || /andhra/i.test(d.state))) ||
      (stateFilter === "TS" && (d.state === "TS" || /telangana/i.test(d.state)));
    return matchQ && matchS;
  });

  return (
    <div className="min-h-screen bg-[#FAF6EE] dark:bg-[#181818] pb-24">
      <div className="bg-white dark:bg-[#212422] border-b border-[#E6DFD1] dark:border-[#2F3531] sticky top-0 z-30">
        <div className="max-w-lg mx-auto px-4 pt-4 pb-3">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <button onClick={() => navigate("/")} className="text-xs font-bold text-[#15803D] bg-[#ECF5EE] px-2.5 py-1.5 rounded-lg">
                ← Home
              </button>
              <div>
                <h1 className="text-lg font-extrabold text-[#1C241B] dark:text-white font-heading">Mandi Prices</h1>
                <p className="text-xs text-[#5C665A] dark:text-[#9CA3AF]">
                  {liveStatus === "live" ? sourceMeta.source : "Reference MSP rates (not live mandi feed)"}
                </p>
              </div>
            </div>

            <span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border ${
                liveStatus === "live"
                  ? "bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]"
                  : "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]"
              }`}
            >
              {liveStatus === "live" ? "Live Agmarknet" : "Reference Mode"}
            </span>
          </div>

          <div className="relative mb-2">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search crop or mandi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] dark:border-[#2F3531] rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {["All", "AP", "TS"].map((s) => (
              <button
                key={s}
                onClick={() => setStateFilter(s)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  stateFilter === s ? "bg-[#15803D] text-white border-[#15803D]" : "bg-white dark:bg-[#212422] text-[#5C665A] border-[#E6DFD1] dark:border-[#2F3531]"
                }`}
              >
                {s === "All" ? "All States" : s === "AP" ? "Andhra Pradesh" : "Telangana"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-3">
        {liveStatus !== "live" && (
          <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3 space-y-1">
            <p className="text-xs font-bold text-[#92400E]">Live Mandi API Not Configured</p>
            <p className="text-[11px] text-[#92400E] leading-relaxed">
              {statusReason} Below are static MSP / reference baseline benchmarks (zero random prices). Check official daily arrivals on{" "}
              <a href="https://agmarknet.gov.in/" target="_blank" rel="noreferrer" className="underline font-bold text-[#15803D]">
                agmarknet.gov.in
              </a>{" "}
              or{" "}
              <a href="https://enam.gov.in/" target="_blank" rel="noreferrer" className="underline font-bold text-[#15803D]">
                e-NAM
              </a>.
            </p>
          </div>
        )}

        {liveStatus === "live" && sourceMeta.fetchedAt && (
          <p className="text-[11px] text-[#15803D] font-semibold px-1">
            Source: {sourceMeta.source} · Last updated: {new Date(sourceMeta.fetchedAt).toLocaleString("en-IN")}
          </p>
        )}

        {filtered.length === 0 ? (
          <div className="text-center py-14 bg-white dark:bg-[#212422] border border-[#E6DFD1] rounded-2xl">
            <div className="text-4xl mb-2">🌾</div>
            <p className="text-[#5C665A] text-sm font-semibold">No mandi entries match "{search}"</p>
          </div>
        ) : (
          filtered.map((row, i) => (
            <div key={`${row.market}-${row.crop}-${i}`} className="bg-white dark:bg-[#212422] border border-[#E6DFD1] dark:border-[#2F3531] rounded-2xl p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 bg-[#F0FDF4] dark:bg-[#18291F] rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                    {row.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#1C241B] dark:text-white text-sm truncate">
                      {row.crop} {row.variety ? `(${row.variety})` : ""}
                    </div>
                    <div className="text-xs text-[#5C665A] dark:text-[#9CA3AF] mt-0.5 truncate">
                      {row.market}{row.state ? `, ${row.state}` : ""} · per {row.unit}
                    </div>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="font-extrabold text-[#1C241B] dark:text-white text-base">
                    ₹{Number(row.refPrice || 0).toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] font-semibold text-[#6B7280] mt-0.5">
                    {row.isLive ? `Date: ${row.arrivalDate || "Today"}` : row.note}
                  </div>
                </div>
              </div>

              {row.isLive && (row.minPrice || row.maxPrice) && (
                <div className="flex justify-between text-xs text-[#5C665A] mt-3 pt-2.5 border-t border-[#F3EDE0] dark:border-[#2F3531]">
                  <span>Min: ₹{Number(row.minPrice || 0).toLocaleString("en-IN")}</span>
                  <span>Max: ₹{Number(row.maxPrice || 0).toLocaleString("en-IN")}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
