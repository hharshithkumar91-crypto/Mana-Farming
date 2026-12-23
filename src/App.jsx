import React, { Suspense, lazy, useEffect, useState } from "react";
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
const Research = lazy(() => import("./pages/Research.jsx"));
const Weather = lazy(() => import("./pages/Weather.jsx"));
const Messages = lazy(() => import("./pages/Messages.jsx"));
const Transport = lazy(() => import("./pages/Transport.jsx"));
const Students = lazy(() => import("./pages/Students.jsx"));
const StartFarming = lazy(() => import("./pages/StartFarming.jsx"));
const Academy = lazy(() => import("./pages/Academy.jsx"));

function Loading() {
  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] p-4 max-w-7xl mx-auto space-y-4">
      <div className="h-14 bg-[#EFECE3] dark:bg-[#1C241F] rounded-2xl skeleton-pulse" />
      <div className="h-52 bg-[#EFECE3] dark:bg-[#1C241F] rounded-2xl skeleton-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="h-40 bg-[#EFECE3] dark:bg-[#1C241F] rounded-2xl skeleton-pulse" />
        <div className="h-40 bg-[#EFECE3] dark:bg-[#1C241F] rounded-2xl skeleton-pulse" />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] flex items-center justify-center p-6 text-center pb-24">
      <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-8 max-w-sm w-full shadow-card">
        <div className="w-16 h-16 bg-[#FAF8F2] dark:bg-[#141A16] rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🌾</div>
        <h1 className="heading-6 text-[#1E3D26] dark:text-white">Page not found</h1>
        <p className="body-6 text-[#5B6B61] dark:text-[#9CA3AF] mt-2">This page does not exist in Mana Farming.</p>
        <Link to="/" className="inline-block mt-4 bg-[#1E3D26] text-white button-sm py-2.5 px-5 rounded-xl">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("mf_theme") === "dark");

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      localStorage.setItem("mf_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("mf_theme", "light");
    }
  }, [dark]);

  const toggleTheme = () => setDark((d) => !d);

  return (
    <HashRouter>
      <div className="w-full relative min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] text-[#1E2923] dark:text-[#F3F4F6] transition-colors duration-300">
        <main id="main-content">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home dark={dark} toggleTheme={toggleTheme} />} />
              <Route path="/mandi" element={<Mandi />} />
              <Route path="/scan" element={<Scan />} />
              <Route path="/market" element={<Market dark={dark} toggleTheme={toggleTheme} />} />
              <Route path="/advisor" element={<Advisor />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/profile" element={<Profile dark={dark} toggleTheme={toggleTheme} />} />
              <Route path="/ai" element={<ManaAI />} />
              <Route path="/profit" element={<Profit />} />
              <Route path="/farm" element={<Farm />} />
              <Route path="/sell" element={<Sell />} />
              <Route path="/research" element={<Research />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/transport" element={<Transport />} />
              <Route path="/students" element={<Students />} />
              <Route path="/start" element={<StartFarming />} />
              <Route path="/academy" element={<Academy />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <BottomNav />
      </div>
    </HashRouter>
  );
}
