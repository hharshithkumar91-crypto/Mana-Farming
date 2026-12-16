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

function Loading() {
  return (
    <div className="min-h-screen bg-[#F6FAF6] dark:bg-[#181818] p-4 max-w-7xl mx-auto space-y-4">
      <div className="h-14 bg-[#ECF5EE] dark:bg-[#212422] rounded-2xl skeleton-pulse" />
      <div className="h-52 bg-[#ECF5EE] dark:bg-[#212422] rounded-2xl skeleton-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="h-40 bg-[#ECF5EE] dark:bg-[#212422] rounded-2xl skeleton-pulse" />
        <div className="h-40 bg-[#ECF5EE] dark:bg-[#212422] rounded-2xl skeleton-pulse" />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[#F6FAF6] dark:bg-[#181818] flex items-center justify-center p-6 text-center pb-24">
      <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-8 max-w-sm w-full shadow-card">
        <div className="w-16 h-16 bg-[#F6FAF6] dark:bg-[#181818] rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🌾</div>
        <h1 className="heading-6 text-[#252B27] dark:text-white">Page not found</h1>
        <p className="body-6 text-[#636B66] dark:text-[#9CA3AF] mt-2">This page does not exist in Mana Farming.</p>
        <Link to="/" className="inline-block mt-4 bg-[#15803D] text-white button-sm py-2.5 px-5 rounded-xl">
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
      <div className="w-full relative min-h-screen bg-[#F6FAF6] dark:bg-[#181818] text-[#252B27] dark:text-[#F3F4F6] transition-colors duration-300">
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
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <BottomNav />
      </div>
    </HashRouter>
  );
}
