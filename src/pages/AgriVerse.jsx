import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import PlantScience360 from "../features/agriverse/PlantScience360.jsx";
import IndiaExplorer from "../features/agriverse/IndiaExplorer.jsx";
import FutureFarmSimulator from "../features/agriverse/FutureFarmSimulator.jsx";
import { SourceBadge } from "../components/common/ThemeStates.jsx";

const TABS = [
  { id: "anatomy", label: "Plant Science 360" },
  { id: "india", label: "India Agriculture Explorer" },
  { id: "simulator", label: "Future Farm Simulator" },
];

export default function AgriVerse() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = TABS.some((t) => t.id === searchParams.get("tab")) ? searchParams.get("tab") : "anatomy";
  const [tab, setTab] = useState(initialTab);

  const selectTab = (id) => {
    setTab(id);
    setSearchParams({ tab: id });
  };

  return (
    <div className="min-h-screen bg-[var(--mf-bg)] pb-24">
      <header
        style={{ backgroundColor: "var(--mf-header-bg)" }}
        className="sticky top-0 z-30 backdrop-blur-md border-b border-[var(--mf-border)]"
      >
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate("/")} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-display text-[var(--mf-text)] leading-tight">
                Mana AgriVerse 360
              </h1>
              <p className="text-xs text-[var(--mf-text-muted)]">
                Plant biology, India agro-climatic zones, and transparent farming scenario comparisons
              </p>
            </div>
          </div>
          <SourceBadge kind="verified" label="Accessible 2D Science · ICAR Grounded" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-5">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                tab === t.id
                  ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                  : "mf-input hover:border-[var(--mf-accent)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "anatomy" && <PlantScience360 />}
        {tab === "india" && <IndiaExplorer />}
        {tab === "simulator" && <FutureFarmSimulator />}
      </main>
    </div>
  );
}
