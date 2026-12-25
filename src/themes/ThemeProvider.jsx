import React, { createContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_THEME_ID,
  THEME_STORAGE_KEY,
  getThemeMeta,
  normalizeThemeId,
} from "./themeConfig.js";

export const ThemeContext = createContext({
  themeId: DEFAULT_THEME_ID,
  theme: getThemeMeta(DEFAULT_THEME_ID),
  dark: false,
  isEasyMode: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

function resolveInitialTheme() {
  try {
    const stored = normalizeThemeId(localStorage.getItem(THEME_STORAGE_KEY));
    if (stored) return stored;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return "dark-agritech";
    }
  } catch {
    // Storage may be restricted in private browsing contexts; fall back cleanly.
  }
  return DEFAULT_THEME_ID;
}

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(resolveInitialTheme);

  const theme = useMemo(() => getThemeMeta(themeId), [themeId]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.id;

    if (theme.isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      // Ignore persistence failures when storage quota is unavailable.
    }
  }, [theme]);

  const setTheme = (nextId) => {
    const normalized = normalizeThemeId(nextId);
    if (normalized) {
      setThemeId(normalized);
    }
  };

  // Preserves the existing light/dark quick toggle while keeping all 5 themes selectable.
  const toggleTheme = () => {
    setThemeId((current) => (getThemeMeta(current).isDark ? "organic-premium" : "dark-agritech"));
  };

  const value = useMemo(
    () => ({
      themeId: theme.id,
      theme,
      dark: theme.isDark,
      isEasyMode: theme.largeControls,
      setTheme,
      toggleTheme,
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
