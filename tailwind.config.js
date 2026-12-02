/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#15803D", light: "#16A34A", muted: "#22C55E" },
        ivory: { DEFAULT: "#F6FAF6", warm: "#ECF5EE", muted: "#DCECE0" },
        harvest: { DEFAULT: "#EAB308", dark: "#CA8A04", muted: "#FEF9C3" },
        charcoal: { DEFAULT: "#1E2923", soft: "#334139", muted: "#5B6B61", faint: "#86968C" },
        darkbg: { DEFAULT: "#141A16", card: "#1C241F", border: "#2A362E" },
        border: "#DCE6DE",
      },
      fontFamily: {
        display: ['"DM Serif Display"', "Georgia", "serif"],
        heading: ["Manrope", "system-ui", "sans-serif"],
        body: ["Manrope", "Inter", "system-ui", "sans-serif"],
        telugu: ['"Noto Sans Telugu"', "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 12px rgba(21, 128, 61, 0.06)",
        "card-hover": "0 8px 24px rgba(21, 128, 61, 0.12)",
        nav: "0 -1px 16px rgba(0,0,0,0.05)",
      },
    },
  },
  plugins: [],
};
