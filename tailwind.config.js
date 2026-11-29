/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#1B4332", light: "#2D6A4F", muted: "#40916C" },
        ivory: { DEFAULT: "#FEFDF8", warm: "#F7F4ED", muted: "#EDE8DC" },
        harvest: { DEFAULT: "#B7791F", light: "#D4A843", muted: "#F5DEB3" },
        sage: { DEFAULT: "#E9F2EC", deep: "#D1E7D8" },
        bark: { DEFAULT: "#1A1A1A", soft: "#374151", muted: "#6B7280", faint: "#9CA3AF" },
        border: "#E8E2D6",
      },
      fontFamily: {
        display: ['"DM Serif Display"', "Georgia", "serif"],
        heading: ["Manrope", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        telugu: ['"Noto Sans Telugu"', "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 16px rgba(0,0,0,0.06)",
        "card-hover": "0 8px 30px rgba(0,0,0,0.1)",
        nav: "0 -1px 20px rgba(0,0,0,0.05)",
      },
    },
  },
  plugins: [],
};
