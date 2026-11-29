/** @type {import('tailwindcss').Config} */
export default {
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
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        heading: ['Manrope', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        telugu: ['"Noto Sans Telugu"', 'sans-serif'],
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        card: '0 2px 16px rgba(0,0,0,0.06)',
        'card-hover': '0 8px 30px rgba(0,0,0,0.1)',
        nav: '0 -1px 20px rgba(0,0,0,0.05)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
