import React, { Suspense, lazy } from "react";
import { HashRouter, Routes, Route, Link } from "react-router-dom";
import BottomNav from "./components/BottomNav.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const Mandi = lazy(() => import("./pages/Mandi.jsx"));
const Scan = lazy(() => import("./pages/Scan.jsx"));
const Market = lazy(() => import("./pages/Market.jsx"));
const Advisor = lazy(() => import("./pages/Advisor.jsx"));
const Schemes = lazy(() => import("./pages/Schemes.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const ManaAI = lazy(() => import("./pages/ManaAI.jsx"));
const Profit = lazy(() => import("./pages/Profit.jsx"));
const Farm = lazy(() => import("./pages/Farm.jsx"));
const Sell = lazy(() => import("./pages/Sell.jsx"));

function Loading() {
  return (
    <div className="min-h-screen bg-[#FEFDF8] p-4 space-y-4">
      <div className="h-14 bg-[#F7F4ED] rounded-2xl skeleton-pulse" />
      <div className="h-52 bg-[#F7F4ED] rounded-2xl skeleton-pulse" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-40 bg-[#F7F4ED] rounded-2xl skeleton-pulse" />
        <div className="h-40 bg-[#F7F4ED] rounded-2xl skeleton-pulse" />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[#FEFDF8] flex items-center justify-center p-6 text-center pb-24">
      <div className="bg-white border border-[#E8E2D6] rounded-2xl p-8 max-w-sm w-full shadow-card">
        <div className="w-16 h-16 bg-[#F7F4ED] rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🌾</div>
        <h1 className="text-xl font-bold text-[#1A1A1A] font-heading">Page not found</h1>
        <p className="text-sm text-[#6B7280] font-body mt-2">This page doesn't exist in Mana Farming.</p>
        <Link to="/" className="inline-block mt-4 bg-[#1B4332] text-white text-sm font-bold font-heading py-2.5 px-5 rounded-xl">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <div className="max-w-md mx-auto relative min-h-screen bg-[#FEFDF8]">
        <main id="main-content">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/mandi" element={<Mandi />} />
              <Route path="/scan" element={<Scan />} />
              <Route path="/market" element={<Market />} />
              <Route path="/advisor" element={<Advisor />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/ai" element={<ManaAI />} />
              <Route path="/profit" element={<Profit />} />
              <Route path="/farm" element={<Farm />} />
              <Route path="/sell" element={<Sell />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <BottomNav />
      </div>
    </HashRouter>
  );
}
