# 🌾 Mana Farming — Agricultural Marketplace & Crop Intelligence

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **Grow Better. Trade Smarter.**  
> Mana Farming is a responsive agricultural marketplace and crop-research companion built with React, Vite and Tailwind CSS. The current GitHub repository contains the frontend only.

---

## 🌐 Live Frontend (GitHub Pages)
- **Live Site**: [https://hharshithkumar91-crypto.github.io/Mana-Farming/](https://hharshithkumar91-crypto.github.io/Mana-Farming/)
- **Repository**: [https://github.com/hharshithkumar91-crypto/Mana-Farming](https://github.com/hharshithkumar91-crypto/Mana-Farming)

> **Note on Static Hosting vs Backend Services:**  
> GitHub Pages hosts the static React frontend only. When `VITE_API_URL` is not configured, marketplace products, saved crop guides, farm notes and order previews are local demonstration data. The repository currently has no `backend/` directory. Secure sign-in, shared seller listings, real orders, payments, persistent uploads and server-side inventory are not available until a separately deployed backend is built and connected.

---

## 🚀 Key Modules

- **Mana Market & Seller Centre** (`Market.jsx`, `Sell.jsx`): Browse 111 illustrative catalogue entries across produce, grains, pulses, seeds, fertilizers, tools, irrigation, livestock supplies, spices, organic inputs and storage. Built-in catalogue prices, quantities and sellers are examples, not live offers. Local checkout saves a preview only: it does not contact a seller, reserve stock or take payment. Seller photo files can be used in local drafts; persistent uploads need a backend.
- **Crop Research Library** (`Research.jsx`): 16 crop guides with plain-language cultivation notes, regional calendar prompts, growth stages, crop comparison, saved guides and reference links. Always confirm sowing and crop-care decisions with current state agricultural university or KVK guidance.
- **Weather & Farm Intelligence** (`Weather.jsx`): All-India `State → District → Mandal → Village → PIN` hierarchy + optional GPS, current temperature/humidity/wind speed & direction, 12-hour & 7-day forecasts via Open-Meteo, and crop-stage weather advisories.
- **Mandi Prices, Plant Doctor, Profit Calculator, Mana AI & Schemes** (`Mandi.jsx`, `Scan.jsx`, `Profit.jsx`, `ManaAI.jsx`, `Schemes.jsx`).

---

## 🛠️ Local Development

### Frontend
```bash
git clone https://github.com/hharshithkumar91-crypto/Mana-Farming.git
cd Mana-Farming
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

## Current limitations

- Built-in products are sample catalogue data. They are not actual seller offers, verified stock or customer reviews.
- Local seller drafts and saved crop guides are stored in this browser only. Clearing browser data can remove them.
- Uploaded seller photos are supported only in local drafts at present; they are not uploaded to shared storage.
- Checkout is a local preview. There is no live order, payment, delivery, refund or stock-reservation service.
- Crop Doctor does not claim to diagnose a crop until a validated image-analysis model is connected.

## 🔒 Security Rules
- Never put private API keys, database URLs, SMS provider tokens, or payment secrets inside variables prefixed with `VITE_`.
- `.env`, `.env.local`, and `.env.*.local` are excluded in `.gitignore`.
- The backend is not included in this repository yet. Do not add MongoDB connection strings, SMS provider secrets or payment keys to frontend files or `VITE_` variables.
