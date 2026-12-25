import React from "react";
import { useNavigate } from "react-router-dom";
import { SourceBadge } from "../../components/common/ThemeStates.jsx";

/**
 * Combines a user's saved plant scans, water/irrigation logs, and harvest records
 * into one chronological farming journal without inventing synthetic entries.
 */
export default function FarmJournalTimeline({ scans = [], waterLogs = [], harvests = [] }) {
  const navigate = useNavigate();

  const entries = [
    ...scans.map((s) => ({
      id: `scan-${s._id || s.createdAt}`,
      date: s.createdAt || new Date().toISOString(),
      kind: "Plant Scan",
      title: `${s.plantCommonName}${s.visibleFruitCount !== null && s.visibleFruitCount !== undefined ? ` · ${s.visibleFruitCount} visible fruits` : ""}`,
      detail: `Stage: ${s.growthStage || "not_assessed"}${s.actualHarvestKg !== null && s.actualHarvestKg !== undefined ? ` · Actual: ${s.actualHarvestKg} kg` : ""}`,
      path: "/scan",
      badgeKind: s.sourceType === "validated_vision_model" ? "verified" : "farmer",
    })),
    ...waterLogs.map((w) => ({
      id: `water-${w._id || w.recordedAt}`,
      date: w.recordedAt || w.createdAt || new Date().toISOString(),
      kind: "Water Log",
      title: `${w.method || "drip"} · ${w.waterUsedLitres || 0} L (${w.durationMinutes || 0} min)`,
      detail: w.soilMoisturePercent !== null && w.soilMoisturePercent !== undefined
        ? `Soil moisture: ${w.soilMoisturePercent}%`
        : w.notes || "Irrigation activity recorded",
      path: "/farm",
      badgeKind: "farmer",
    })),
    ...harvests.map((h) => ({
      id: `harvest-${h._id || h.createdAt}`,
      date: h.expectedHarvestDate || h.createdAt || new Date().toISOString(),
      kind: "Harvest Plan",
      title: `${h.cropName} · ${h.estimatedQuantityKg || 0} kg`,
      detail: `Status: ${h.status || "planned"}`,
      path: "/farm",
      badgeKind: "estimate",
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8);

  return (
    <section className="mf-card p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">My Farm Journal</h2>
          <p className="text-[11px] text-[var(--mf-text-muted)]">
            Chronological log of your plant scans, irrigation records, and harvest plans
          </p>
        </div>
        <SourceBadge kind="farmer" label={`${entries.length} Recorded`} />
      </div>

      {entries.length === 0 ? (
        <div className="mf-surface-alt p-4 text-xs text-[var(--mf-text-muted)] space-y-2">
          <p>No journal entries yet. Record your first plant scan or irrigation activity to build a season timeline.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate("/scan")} className="mf-btn-primary text-xs px-3.5 py-2 rounded-xl">
              Scan a Plant
            </button>
            <button type="button" onClick={() => navigate("/farm")} className="mf-btn-secondary text-xs px-3.5 py-2 rounded-xl">
              Log Farm / Water
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => navigate(entry.path)}
              className="w-full text-left mf-surface-alt p-3 hover:border-[var(--mf-accent)] flex flex-wrap items-center justify-between gap-2"
            >
              <div>
                <p className="text-xs font-extrabold text-[var(--mf-text)]">
                  <span className="text-[var(--mf-accent)] mr-1.5">[{entry.kind}]</span>
                  {entry.title}
                </p>
                <p className="text-[11px] text-[var(--mf-text-muted)] mt-0.5">{entry.detail}</p>
              </div>
              <span className="text-[10px] font-semibold text-[var(--mf-text-muted)]">
                {new Date(entry.date).toLocaleDateString("en-IN")}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
