import React from "react";
import { THEMES } from "../../themes/themeConfig.js";
import { useTheme } from "../../themes/useTheme.js";

/**
 * Allows switching between all 5 Mana Farming themes in either a compact header bar
 * or an expanded settings grid inside Profile.
 */
export default function ThemeSwitcher({ variant = "compact" }) {
  const { themeId, setTheme } = useTheme();

  if (variant === "cards") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" role="radiogroup" aria-label="Select visual theme">
        {THEMES.map((item) => {
          const active = item.id === themeId;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(item.id)}
              className={`text-left rounded-2xl p-3.5 border transition-all ${
                active
                  ? "border-[var(--mf-accent)] ring-2 ring-[var(--mf-accent)]/25 bg-[var(--mf-surface-alt)]"
                  : "border-[var(--mf-border)] bg-[var(--mf-surface)] hover:border-[var(--mf-accent)]/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm font-bold text-[var(--mf-text)] font-heading">{item.name}</span>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {item.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs text-[var(--mf-text-muted)] leading-relaxed">{item.description}</p>
              <p className="text-[11px] font-semibold text-[var(--mf-accent)] mt-2">
                {active ? "✓ Active theme" : `Best for: ${item.bestFor}`}
              </p>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--mf-text)]">
      <span className="sr-only">Theme</span>
      <select
        aria-label="Choose visual theme"
        value={themeId}
        onChange={(e) => setTheme(e.target.value)}
        className="bg-[var(--mf-surface)] text-[var(--mf-text)] border border-[var(--mf-border)] rounded-full px-3 py-1.5 text-xs font-bold outline-none focus:border-[var(--mf-accent)] cursor-pointer"
      >
        {THEMES.map((item) => (
          <option key={item.id} value={item.id}>
            {item.shortName}
          </option>
        ))}
      </select>
    </label>
  );
}
