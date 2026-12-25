import React, { useState } from "react";
import { PLANT_PARTS } from "./agriverseData.js";
import { CROP_LIBRARY } from "../../data/crops.js";

export default function PlantScience360() {
  const [selectedPartId, setSelectedPartId] = useState("roots");
  const [selectedCropId, setSelectedCropId] = useState(CROP_LIBRARY[0].id);
  const [stageIndex, setStageIndex] = useState(0);

  const part = PLANT_PARTS.find((p) => p.id === selectedPartId) || PLANT_PARTS[0];
  const crop = CROP_LIBRARY.find((c) => c.id === selectedCropId) || CROP_LIBRARY[0];
  const stages = crop.stages || [];
  const safeStageIdx = Math.min(stageIndex, Math.max(0, stages.length - 1));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 mf-card p-4 flex flex-col items-center justify-between gap-3">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[var(--mf-text)] font-heading">
              Interactive Plant Anatomy (2D Accessible Model)
            </h2>
            <span className="text-[11px] font-bold text-[var(--mf-accent)]">Tap any part</span>
          </div>

          <svg
            viewBox="0 0 280 320"
            className="w-full max-w-[260px] h-auto select-none"
            role="img"
            aria-label="Interactive plant anatomy diagram with flower, fruit, leaves, stem, roots, and soil layers"
          >
            {/* Sky & air backdrop */}
            <rect x="0" y="0" width="280" height="215" rx="14" fill="var(--mf-surface-alt)" />
            {/* Soil horizon */}
            <rect
              x="0"
              y="215"
              width="280"
              height="105"
              rx="10"
              fill={selectedPartId === "soil_horizon" ? "#7C4D2B" : "#5C3A21"}
              className="cursor-pointer transition-colors"
              onClick={() => setSelectedPartId("soil_horizon")}
            />
            <line x1="0" y1="255" x2="280" y2="255" stroke="#8C6239" strokeDasharray="4 4" />
            <text x="12" y="238" fill="#FDE68A" fontSize="10" fontWeight="bold">Topsoil (0–15 cm)</text>
            <text x="12" y="276" fill="#E5D3B3" fontSize="10">Subsoil & Moisture Zone</text>

            {/* Roots */}
            <g
              onClick={() => setSelectedPartId("roots")}
              className="cursor-pointer"
              stroke={selectedPartId === "roots" ? "#FACC15" : "#E7C48B"}
              strokeWidth={selectedPartId === "roots" ? "4" : "2.5"}
              fill="none"
            >
              <path d="M140 215 Q138 250 120 285" />
              <path d="M140 215 Q142 255 162 290" />
              <path d="M135 235 Q115 245 96 262" />
              <path d="M145 240 Q168 250 186 266" />
              <path d="M140 225 L140 296" />
            </g>

            {/* Stem */}
            <rect
              x="134"
              y="88"
              width="12"
              height="128"
              rx="6"
              fill={selectedPartId === "stem" ? "#FACC15" : "#2E7D32"}
              onClick={() => setSelectedPartId("stem")}
              className="cursor-pointer transition-colors"
            />

            {/* Leaves */}
            <g onClick={() => setSelectedPartId("leaves")} className="cursor-pointer">
              <ellipse
                cx="98"
                cy="150"
                rx="36"
                ry="14"
                transform="rotate(-22 98 150)"
                fill={selectedPartId === "leaves" ? "#22C55E" : "#15803D"}
                stroke={selectedPartId === "leaves" ? "#FACC15" : "none"}
                strokeWidth="2.5"
              />
              <ellipse
                cx="182"
                cy="134"
                rx="36"
                ry="14"
                transform="rotate(22 182 134)"
                fill={selectedPartId === "leaves" ? "#22C55E" : "#15803D"}
                stroke={selectedPartId === "leaves" ? "#FACC15" : "none"}
                strokeWidth="2.5"
              />
            </g>

            {/* Fruit / Pod */}
            <g onClick={() => setSelectedPartId("fruit")} className="cursor-pointer">
              <circle
                cx="176"
                cy="176"
                r="14"
                fill={selectedPartId === "fruit" ? "#F97316" : "#EA580C"}
                stroke={selectedPartId === "fruit" ? "#FACC15" : "#FFFFFF"}
                strokeWidth="2.5"
              />
              <text x="176" y="180" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">Pod</text>
            </g>

            {/* Flower / Panicle */}
            <g onClick={() => setSelectedPartId("flower")} className="cursor-pointer">
              <circle cx="140" cy="64" r="18" fill={selectedPartId === "flower" ? "#FDE047" : "#FACC15"} stroke="#CA8A04" strokeWidth="2.5" />
              <circle cx="140" cy="64" r="7" fill="#92400E" />
            </g>
          </svg>

          <div className="flex flex-wrap gap-1.5 justify-center">
            {PLANT_PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPartId(p.id)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-full border transition-colors ${
                  selectedPartId === p.id
                    ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                    : "mf-input hover:border-[var(--mf-accent)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 mf-card p-5 space-y-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--mf-surface-alt)] text-[var(--mf-accent)]">
              Plant Science 360 · {part.te}
            </span>
            <h3 className="text-xl font-display text-[var(--mf-text)] mt-1">{part.label}</h3>
          </div>

          <div className="space-y-3 text-xs leading-relaxed">
            <div className="mf-surface-alt p-3.5">
              <p className="font-extrabold text-[var(--mf-text)]">How It Works (Biology)</p>
              <p className="text-[var(--mf-text-muted)] mt-1">{part.biology}</p>
            </div>
            <div className="mf-surface-alt p-3.5">
              <p className="font-extrabold text-[var(--mf-text)]">What to Inspect in the Field</p>
              <p className="text-[var(--mf-text-muted)] mt-1">{part.fieldCheck}</p>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-3.5">
              <p className="font-extrabold text-emerald-900 dark:text-emerald-200">Practical Care Tip</p>
              <p className="text-emerald-800 dark:text-emerald-300 mt-1">{part.careTip}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Crop Life-Cycle Explorer */}
      <section className="mf-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[var(--mf-text)] font-heading">
              Seed-to-Harvest Growth Stage Explorer
            </h3>
            <p className="text-xs text-[var(--mf-text-muted)]">
              Inspect verified growth stages, duration, and management milestones
            </p>
          </div>
          <select
            aria-label="Select crop for growth stage explorer"
            value={selectedCropId}
            onChange={(e) => { setSelectedCropId(e.target.value); setStageIndex(0); }}
            className="mf-input rounded-xl px-3 py-2 text-xs font-bold"
          >
            {CROP_LIBRARY.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {stages.map((st, idx) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageIndex(idx)}
              className={`p-3 rounded-xl border text-left transition-all ${
                safeStageIdx === idx
                  ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                  : "mf-surface-alt hover:border-[var(--mf-accent)]"
              }`}
            >
              <p className="text-[10px] font-bold opacity-80">Stage {idx + 1}</p>
              <p className="text-xs font-extrabold mt-0.5">{st}</p>
            </button>
          ))}
        </div>

        <div className="mf-surface-alt p-4 text-xs space-y-1.5">
          <p className="font-extrabold text-[var(--mf-text)]">
            {crop.name} ({crop.botanical}) · Active Stage: {stages[safeStageIdx]}
          </p>
          <p className="text-[var(--mf-text-muted)]"><strong>Irrigation focus:</strong> {crop.irrigation}</p>
          <p className="text-[var(--mf-text-muted)]"><strong>Nutrients (SHC):</strong> {crop.nutrients}</p>
          <p className="text-[11px] text-[var(--mf-accent)] font-semibold">Reference: {crop.source}</p>
        </div>
      </section>
    </div>
  );
}
