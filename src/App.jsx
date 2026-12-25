import React, { Suspense, lazy, useEffect, useState } from "react";
import { HashRouter, Routes, Route, Link } from "react-router-dom";
import BottomNav from "./components/BottomNav.jsx";
import { ThemeProvider } from "./themes/ThemeProvider.jsx";
import { t } from "./i18n.js";

const Home = lazy(() => import("./pages/Home.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const AgriVerse = lazy(() => import("./pages/AgriVerse.jsx"));
const Traceability = lazy(() => import("./pages/Traceability.jsx"));
const Support = lazy(() => import("./pages/Support.jsx"));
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

function OfflineBanner() {
  const [offline, setOffline] = useState(() => (typeof navigator !== "undefined" ? !navigator.onLine : false));

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  if (!offline) return null;
  return (
    <div role="status" className="bg-amber-100 border-b border-amber-300 text-amber-950 text-xs font-bold text-center px-4 py-2">
      {t("offlineNotice")}
    </div>
  );
}

function Loading() {
  return (
    <div className="min-h-screen bg-[var(--mf-bg)] p-4 max-w-7xl mx-auto space-y-4">
      <div className="h-14 bg-[var(--mf-surface-alt)] rounded-2xl skeleton-pulse" />
      <div className="h-52 bg-[var(--mf-surface-alt)] rounded-2xl skeleton-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="h-40 bg-[var(--mf-surface-alt)] rounded-2xl skeleton-pulse" />
        <div className="h-40 bg-[var(--mf-surface-alt)] rounded-2xl skeleton-pulse" />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--mf-bg)] flex items-center justify-center p-6 text-center pb-24">
      <div className="mf-card p-8 max-w-sm w-full">
        <div className="w-16 h-16 bg-[var(--mf-surface-alt)] rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🌾</div>
        <h1 className="heading-6 text-[var(--mf-text)]">Page not found</h1>
        <p className="body-6 text-[var(--mf-text-muted)] mt-2">This page does not exist in Mana Farming.</p>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          <Link to="/" className="mf-btn-primary text-xs py-2.5 px-5 rounded-xl">Back to Home</Link>
          <Link to="/support?tab=feedback" className="mf-btn-secondary text-xs py-2.5 px-4 rounded-xl">Report Link</Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <HashRouter>
        <div className="w-full relative min-h-screen bg-[var(--mf-bg)] text-[var(--mf-text)] transition-colors duration-300">
          <OfflineBanner />
          <main id="main-content">
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/workspace" element={<Dashboard />} />
                <Route path="/agriverse" element={<AgriVerse />} />
                <Route path="/journey" element={<Traceability />} />
                <Route path="/support" element={<Support />} />
                <Route path="/about" element={<Support defaultTab="about" />} />
                <Route path="/privacy" element={<Support defaultTab="privacy" />} />
                <Route path="/terms" element={<Support defaultTab="terms" />} />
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
    </ThemeProvider>
  );
}
