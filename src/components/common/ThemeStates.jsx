import React from "react";

const BADGE_STYLES = {
  verified: "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700",
  farmer: "bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-700",
  hardware: "bg-sky-50 text-sky-900 border-sky-300 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-700",
  estimate: "bg-stone-100 text-stone-800 border-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-600",
  unavailable: "bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-700",
};

export function SourceBadge({ kind = "verified", label }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${BADGE_STYLES[kind] || BADGE_STYLES.estimate}`}>
      {label}
    </span>
  );
}

export function EmptyState({ icon = "🌱", title, message, actionLabel, onAction }) {
  return (
    <div className="mf-card p-6 text-center space-y-2.5">
      <div className="text-3xl" aria-hidden="true">{icon}</div>
      <h3 className="text-base font-bold text-[var(--mf-text)] font-heading">{title}</h3>
      <p className="text-xs text-[var(--mf-text-muted)] max-w-md mx-auto leading-relaxed">{message}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="mf-btn-primary text-xs px-4 py-2 rounded-xl mt-2">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-2xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 p-3.5 flex items-center justify-between gap-3">
      <p className="text-xs font-semibold text-rose-900 dark:text-rose-200">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-xs font-bold px-3 py-1.5 rounded-lg bg-rose-700 text-white flex-shrink-0">
          Retry
        </button>
      )}
    </div>
  );
}
