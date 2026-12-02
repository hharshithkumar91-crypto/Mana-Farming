/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#174C35", light: "#347A48", muted: "#40916C" },
        ivory: { DEFAULT: "#F7F5ED", warm: "#EFECE0", muted: "#E6E1D3" },
        harvest: { DEFAULT: "#E9B94E", dark: "#B7791F", muted: "#FDF4DC" },
        charcoal: { DEFAULT: "#252B27", soft: "#3F4742", muted: "#636B66", faint: "#8C948E" },
        darkbg: { DEFAULT: "#181818", card: "#212422", border: "#2F3531" },
        border: "#E3DEC9",
      },
      fontFamily: {
        display: ['"DM Serif Display"', "Georgia", "serif"],
        heading: ["Manrope", "system-ui", "sans-serif"],
        body: ["Manrope", "Inter", "system-ui", "sans-serif"],
        telugu: ['"Noto Sans Telugu"', "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 12px rgba(23, 76, 53, 0.05)",
        "card-hover": "0 8px 24px rgba(23, 76, 53, 0.1)",
        nav: "0 -1px 16px rgba(0,0,0,0.05)",
      },
    },
  },
  plugins: [],
};
