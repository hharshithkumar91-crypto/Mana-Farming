import React from "react";
import { useNavigate } from "react-router-dom";
import ThemeSwitcher from "../../components/common/ThemeSwitcher.jsx";
import { t } from "../../i18n.js";

const DESKTOP_NAV = [
  { key: "home", path: "/" },
  { key: "explore", path: "/agriverse" },
  { key: "scanner", path: "/scan" },
  { key: "academy", path: "/academy" },
  { key: "marketplace", path: "/market" },
  { key: "workspace", path: "/workspace" },
];

export default function DiscoveryHeader({
  activeLoc,
  weatherQuick,
  lang,
  onCycleLang,
  search,
  onSearchChange,
  onResetFilters,
  onVoiceSearch,
  listening,
  cartCount,
}) {
  const navigate = useNavigate();

  const searchPlaceholder = t("searchPlaceholder", lang);

  return (
    <>
      <header
        style={{ backgroundColor: "var(--mf-header-bg)" }}
        className="hidden md:block sticky top-0 z-40 backdrop-blur-md border-b border-[var(--mf-border)]"
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onResetFilters}
              className="flex items-center gap-2.5 flex-shrink-0 text-left"
            >
              <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="Mana Farming Logo" className="w-9 h-9 rounded-xl shadow-sm" />
              <div>
                <span className="text-sm lg:text-base font-extrabold text-[var(--mf-accent)] font-heading tracking-tight block leading-none whitespace-nowrap">
                  MANA FARMING
                </span>
                <span className="text-[10px] text-[var(--mf-text-muted)] uppercase tracking-wider whitespace-nowrap mt-0.5 block">
                  Discover · Learn · Grow
                </span>
              </div>
            </button>

            <nav aria-label="Primary navigation" className="flex items-center gap-1">
              {DESKTOP_NAV.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="px-3 py-1.5 rounded-full text-xs font-bold text-[var(--mf-text)] hover:bg-[var(--mf-surface-alt)] hover:text-[var(--mf-accent)] whitespace-nowrap transition-colors"
                >
                  {t(item.key, lang)}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/weather")}
              className="hidden xl:flex items-center gap-1.5 mf-input rounded-full px-3 py-1.5 text-left flex-shrink-0 whitespace-nowrap"
            >
              <span className="text-xs">📍</span>
              <span className="text-xs font-bold text-[var(--mf-text)]">{activeLoc.district}</span>
              {weatherQuick && (
                <span className="text-[11px] font-semibold text-[var(--mf-accent)] pl-1 border-l border-[var(--mf-border)]">
                  {Math.round(weatherQuick.temperature_2m)}°C
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onCycleLang}
              title="Switch Language (English / Telugu / Hindi)"
              className="px-3 py-1.5 rounded-full mf-input text-xs font-bold flex-shrink-0 whitespace-nowrap"
            >
              {lang === "en" ? "తెలుగు" : lang === "te" ? "हिन्दी" : "EN"}
            </button>

            <ThemeSwitcher variant="compact" />

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="px-3 py-1.5 rounded-full mf-input text-xs font-bold flex-shrink-0 whitespace-nowrap"
            >
              {t("account", lang)}
            </button>

            <button
              type="button"
              onClick={() => navigate("/market")}
              className="mf-btn-primary px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
            >
              <span>🛒</span>
              <span>{cartCount > 0 ? `Cart (${cartCount})` : "Market"}</span>
            </button>
          </div>
        </div>
      </header>

      <header className="md:hidden sticky top-0 z-40 bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] px-4 pt-3 pb-3 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="MF" className="w-8 h-8 rounded-lg flex-shrink-0" />
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold font-heading tracking-tight leading-none">MANA FARMING</h1>
              <button type="button" onClick={() => navigate("/weather")} className="text-[10px] opacity-90 font-semibold mt-0.5 text-left truncate block">
                {weatherQuick ? `${Math.round(weatherQuick.temperature_2m)}°C · ` : ""}📍 {activeLoc.district} ›
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button type="button" onClick={() => navigate("/workspace")} className="text-[10px] font-bold bg-[var(--mf-gold)] text-[#1E2923] px-2.5 py-1.5 rounded-full">
              Workspace
            </button>
            <ThemeSwitcher variant="compact" />
          </div>
        </div>

        <div className="relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6B61]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white text-[#1E2923] rounded-full pl-10 pr-10 py-2.5 text-xs outline-none"
          />
          <button
            type="button"
            onClick={onVoiceSearch}
            aria-label="Voice search"
            className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-sm ${listening ? "animate-pulse text-red-500" : "text-[#5B6B61]"}`}
          >
            🎤
          </button>
        </div>
      </header>
    </>
  );
}
