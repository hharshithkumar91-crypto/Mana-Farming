import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { getLang, t } from "../i18n.js";

const NAV = [
  {
    key: "home",
    path: "/",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[var(--mf-accent)]" : "text-[var(--mf-text-muted)]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
  },
  {
    key: "explore",
    path: "/agriverse",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[var(--mf-accent)]" : "text-[var(--mf-text-muted)]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3" />
      </svg>
    ),
  },
  {
    key: "scan",
    path: "/scan",
    center: true,
    icon: () => (
      <svg className="w-5 h-5 text-[var(--mf-accent-contrast)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.75 7.5V6a2.25 2.25 0 012.25-2.25h1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5M20.25 16.5V18A2.25 2.25 0 0118 20.25h-1.5M7.5 20.25H6A2.25 2.25 0 013.75 18v-1.5M9 12a3 3 0 116 0 3 3 0 01-6 0z" />
      </svg>
    ),
  },
  {
    key: "market",
    path: "/market",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[var(--mf-accent)]" : "text-[var(--mf-text-muted)]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
      </svg>
    ),
  },
  {
    key: "profile",
    path: "/profile",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[var(--mf-accent)]" : "text-[var(--mf-text-muted)]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const [lang, setLangState] = useState(getLang);

  useEffect(() => {
    const sync = () => setLangState(getLang());
    window.addEventListener("langchange", sync);
    return () => window.removeEventListener("langchange", sync);
  }, []);

  return (
    <nav
      aria-label="Main navigation"
      style={{ backgroundColor: "var(--mf-header-bg)" }}
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 backdrop-blur-md border-t border-[var(--mf-border)] shadow-nav"
    >
      <ul className="max-w-md mx-auto flex items-end justify-around px-1 h-16">
        {NAV.map((item) => {
          const label = t(item.key, lang);
          return (
            <li key={item.path} className="flex-1 flex justify-center">
              {item.center ? (
                <NavLink
                  to={item.path}
                  aria-label="Mana Plant Scanner"
                  className="relative -top-2.5 flex flex-col items-center group"
                >
                  <span className="w-12 h-12 bg-[var(--mf-accent)] rounded-full flex items-center justify-center shadow-lg group-active:scale-95 transition-transform ring-4 ring-[var(--mf-bg)]">
                    {item.icon(false)}
                  </span>
                  <span className="text-[9px] font-bold text-[var(--mf-accent)] font-body mt-0.5">{label}</span>
                </NavLink>
              ) : (
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center min-h-[48px] transition-all ${isActive ? "text-[var(--mf-accent)]" : "text-[var(--mf-text-muted)]"}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.icon(isActive)}
                      <span className={`text-[9px] mt-0.5 font-body ${isActive ? "font-bold text-[var(--mf-accent)]" : "font-medium text-[var(--mf-text-muted)]"}`}>{label}</span>
                      {isActive && <span className="w-1 h-1 bg-[var(--mf-accent)] rounded-full mt-0.5" />}
                    </>
                  )}
                </NavLink>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
