import React from "react";
import { NavLink } from "react-router-dom";

const NAV = [
  {
    label: "Home",
    path: "/",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[#1B4332]" : "text-[#9CA3AF]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
  },
  {
    label: "Market",
    path: "/market",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[#1B4332]" : "text-[#9CA3AF]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
      </svg>
    ),
  },
  {
    label: "Sell",
    path: "/sell",
    center: true,
    icon: () => (
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 4v16m8-8H4" />
      </svg>
    ),
  },
  {
    label: "Mana AI",
    path: "/ai",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[#1B4332]" : "text-[#9CA3AF]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
      </svg>
    ),
  },
  {
    label: "Profile",
    path: "/profile",
    icon: (a) => (
      <svg className={`w-5 h-5 ${a ? "text-[#1B4332]" : "text-[#9CA3AF]"}`} fill={a ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={a ? 0 : 1.7} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  return (
    <nav aria-label="Main navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#16201B]/95 backdrop-blur-md border-t border-[#E8E2D6] dark:border-[#26352D] shadow-nav">
      <ul className="max-w-md mx-auto flex items-end justify-around px-2 h-16">
        {NAV.map((item) => (
          <li key={item.path} className="flex-1 flex justify-center">
            {item.center ? (
              <NavLink
                to={item.path}
                aria-label="Sell"
                className="relative -top-2.5 flex flex-col items-center group"
              >
                <span className="w-11 h-11 bg-[#1B4332] rounded-2xl flex items-center justify-center shadow-lg group-active:scale-95 transition-transform ring-4 ring-[#FEFDF8]">
                  {item.icon(false)}
                </span>
                <span className="text-[9px] font-bold text-[#1B4332] font-body mt-0.5">Sell</span>
              </NavLink>
            ) : (
              <NavLink
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[48px] transition-all ${isActive ? "text-[#1B4332]" : "text-[#9CA3AF]"}`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.icon(isActive)}
                    <span className={`text-[9px] mt-0.5 font-body ${isActive ? "font-bold text-[#1B4332]" : "font-medium text-[#9CA3AF]"}`}>{item.label}</span>
                    {isActive && <span className="w-1 h-1 bg-[#1B4332] rounded-full mt-0.5" />}
                  </>
                )}
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
