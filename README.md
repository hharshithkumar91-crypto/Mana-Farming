# 🌾 Mana Farming — Agricultural Marketplace & Crop Intelligence

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **Grow Better. Trade Smarter.**  
> Mana Farming is a responsive web marketplace and agricultural companion built with React, Vite, Tailwind CSS, and an Express/MongoDB backend scaffold.

---

## 🌐 Live Frontend (GitHub Pages)
- **Live Site**: [https://hharshithkumar91-crypto.github.io/Mana-Farming/](https://hharshithkumar91-crypto.github.io/Mana-Farming/)
- **Repository**: [https://github.com/hharshithkumar91-crypto/Mana-Farming](https://github.com/hharshithkumar91-crypto/Mana-Farming)

> **Note on Static Hosting vs Backend Services:**  
> GitHub Pages hosts the static React frontend only. Features such as Marketplace checkout, Crop Research Library, Profit Calculator, and My Farm persist locally in demo mode when `VITE_API_URL` is unset, while Weather fetches live forecasts from the Open-Meteo API. Production phone OTP, database-backed orders, and server-side payment verification require deploying the Express + MongoDB server in `../backend`.

---

## 🚀 Key Modules

- **Mana Market & Seller Centre** (`Market.jsx`, `Sell.jsx`): Searchable catalog across Vegetables, Fruits, Grains, Pulses, Seeds, Fertilizers, Pesticides, Equipment, Irrigation, Animal Husbandry, Spices, Organic Inputs, and Storage; interactive quantity & bulk pricing; cart, coupons (`FARM10`), 5-step order tracking, invoices, and verified-buyer reviews.
- **Crop Research Library** (`Research.jsx`): Categorized crop guides referencing ICAR, ANGRAU, PJTSAU, and KVK packages of practices, district/zone-aware sowing windows, growth stages, IPM notes, and side-by-side crop comparison.
- **Weather & Farm Intelligence** (`Weather.jsx`): All-India `State → District → Mandal → Village → PIN` hierarchy + optional GPS, current temperature/humidity/wind speed & direction, 12-hour & 7-day forecasts via Open-Meteo, and crop-stage weather advisories.
- **Mandi Prices, Plant Doctor, Profit Calculator, Mana AI & Schemes** (`Mandi.jsx`, `Scan.jsx`, `Profit.jsx`, `ManaAI.jsx`, `Schemes.jsx`).

---

## 🛠️ Local Development

### Frontend (`frontend/`)
```bash
git clone https://github.com/hharshithkumar91-crypto/Mana-Farming.git
cd Mana-Farming/frontend
npm install --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

### Build, Test & Deploy
```bash
npm test          # Run Vitest suite
npm run build     # Build production bundle into dist/ + 404.html fallback
npm run deploy    # Publish dist/ to gh-pages branch
```

---

## 🔒 Security Rules
- Never put private API keys, database URLs, SMS provider tokens, or payment secrets inside variables prefixed with `VITE_`.
- `.env`, `.env.local`, and `.env.*.local` are excluded in `.gitignore`.
- See `../backend/README.md` for Express + MongoDB deployment instructions.
