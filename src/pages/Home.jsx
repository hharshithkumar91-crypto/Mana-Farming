import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES, DEFAULT_LISTINGS, mergeCatalogListings } from "../data/products.js";
import { CROP_LIBRARY } from "../data/crops.js";
import { getSavedLocation } from "../data/locations.js";
import { PageWrap, LiftCard } from "../components/Motion.jsx";
import { TaglineReveal } from "../components/Reveal.jsx";
import { getProductImageFallback } from "../utils/productImages.js";

const HERO_IMG = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=450&fit=crop&q=80";

function ProductCard({ item, qty, onAdd, onDelta, onOpen }) {
  const discount = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;

  return (
    <LiftCard className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl overflow-hidden flex flex-col shadow-card">
      <div className="relative cursor-pointer" onClick={() => onOpen(item)}>
        <img src={item.img} alt={item.title} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(item.category); }} className="w-full h-32 md:h-36 object-cover" loading="lazy" />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-[#E9B94E] text-[#252B27] text-[9px] font-extrabold font-heading px-2 py-0.5 rounded-md">
            {discount}% OFF
          </span>
        )}
        {item.verified ? (
          <span className="absolute bottom-2 left-2 bg-[#15803D]/90 text-white text-[9px] font-bold font-heading px-2 py-0.5 rounded-md">✓ Seller verified</span>
        ) : item.sampleListing ? (
          <span className="absolute bottom-2 left-2 bg-[#FFF9E9]/95 text-[#72551B] text-[9px] font-bold px-2 py-0.5 rounded-md">Example listing</span>
        ) : null}
      </div>

      <div className="p-3 flex flex-col flex-1">
        <p className="text-[10px] text-[#16A34A] dark:text-[#E9B94E] font-bold font-body uppercase tracking-wide">
          {item.category}
        </p>
        <h3
          onClick={() => onOpen(item)}
          className="text-xs md:text-sm font-bold text-[#252B27] dark:text-white font-heading leading-snug line-clamp-2 mt-0.5 cursor-pointer"
        >
          {item.title}
        </h3>
        <p className="text-[10px] text-[#636B66] dark:text-[#9CA3AF] font-body mt-0.5 truncate">
          {item.sampleListing ? "Example seller · " + (item.location || "India") : item.seller + " · " + item.location}
        </p>

        <div className="flex items-center gap-1 mt-1">
          {typeof item.rating === "number" && item.reviewsCount > 0 ? (
            <><span className="text-xs text-[#E9B94E]">★</span><span className="text-[11px] font-bold text-[#252B27] dark:text-white">{item.rating.toFixed(1)}</span><span className="text-[10px] text-[#8C948E]">({item.reviewsCount})</span></>
          ) : <span className="text-[10px] text-[#8C948E]">No reviews yet</span>}
          <span className="text-[10px] text-[#16A34A] dark:text-[#E9B94E] ml-auto font-semibold">{item.sampleListing ? "Example" : item.stock + " listed"}</span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2.5">
          <div>
            <span className="text-sm md:text-base font-extrabold text-[#252B27] dark:text-white font-heading">₹{item.price}</span>
            <span className="text-[10px] text-[#636B66] dark:text-[#9CA3AF]">/{item.unit}</span>
            {item.mrp > item.price && (
              <span className="text-[10px] text-[#8C948E] line-through ml-1">₹{item.mrp}</span>
            )}
          </div>

          {qty > 0 ? (
            <div className="flex items-center gap-1.5 bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-lg px-1.5 py-1">
              <button onClick={() => onDelta(item.id, -1)} className="w-5 h-5 text-[#15803D] dark:text-white font-bold text-xs">−</button>
              <span className="text-xs font-extrabold text-[#15803D] dark:text-white w-4 text-center">{qty}</span>
              <button onClick={() => onDelta(item.id, 1)} className="w-5 h-5 bg-[#15803D] text-white rounded font-bold text-xs">+</button>
            </div>
          ) : (
            <button
              onClick={() => onAdd(item.id)}
              className="bg-[#15803D] hover:bg-[#16A34A] text-white text-[11px] font-bold font-heading px-3 py-1.5 rounded-lg active:scale-95 transition-all"
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </LiftCard>
  );
}

export default function Home({ dark, toggleTheme }) {
  const navigate = useNavigate();
  const [listings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mf_listings"));
      return mergeCatalogListings(saved);
    } catch { return DEFAULT_LISTINGS; }
  });
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_cart")) || {}; } catch { return {}; }
  });
  const [recentIds, setRecentIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_recent")) || [1, 2, 5]; } catch { return [1, 2, 5]; }
  });
  const [activeLoc] = useState(getSavedLocation);
  const [weatherQuick, setWeatherQuick] = useState(null);
  const [lang, setLang] = useState(() => localStorage.getItem("mf_lang") || "en");
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");
  const [listening, setListening] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => { localStorage.setItem("mf_lang", lang); }, [lang]);

  useEffect(() => {
    const lat = activeLoc.lat || 16.3067;
    const lon = activeLoc.lon || 80.4365;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.current && setWeatherQuick(d.current))
      .catch(() => {});
  }, [activeLoc]);

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2200); };

  const saveCart = (next) => { setCart(next); localStorage.setItem("mf_cart", JSON.stringify(next)); };
  const addToCart = (id) => {
    const item = listings.find((l) => l.id === id);
    if (!item) return;
    saveCart({ ...cart, [id]: Math.min(item.stock, (cart[id] || 0) + (item.minOrder || 1)) });
    notify(`Added ${item.title} to cart`);
  };
  const deltaCart = (id, delta) => {
    const nextQty = (cart[id] || 0) + delta;
    const next = { ...cart };
    if (nextQty <= 0) delete next[id];
    else next[id] = nextQty;
    saveCart(next);
  };

  const openProduct = (item) => {
    const nextRecent = [item.id, ...recentIds.filter((r) => r !== item.id)].slice(0, 6);
    setRecentIds(nextRecent);
    localStorage.setItem("mf_recent", JSON.stringify(nextRecent));
    navigate("/market", { state: { productId: item.id } });
  };

  const startVoiceSearch = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify("Voice search not supported in this browser");
    const rec = new SR();
    rec.lang = lang === "te" ? "te-IN" : "en-IN";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => setSearch(e.results[0][0].transcript);
    rec.start();
  };

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const ordersCount = (() => {
    try { return (JSON.parse(localStorage.getItem("mf_orders")) || []).length; } catch { return 0; }
  })();

  const filtered = listings.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || item.seller.toLowerCase().includes(q);
    const matchC = selectedCat === "All" || item.category === selectedCat;
    return matchQ && matchC;
  });

  const offers = listings.filter((l) => l.section === "offer").slice(0, 4);
  const offerIds = new Set(offers.map((o) => o.id));
  const popular = listings.filter((l) => l.section === "popular" && !offerIds.has(l.id)).slice(0, 4);
  const popularIds = new Set(popular.map((p) => p.id));
  const wholesale = listings.filter((l) => l.section === "wholesale" && !offerIds.has(l.id) && !popularIds.has(l.id)).slice(0, 4);
  const wholesaleIds = new Set(wholesale.map((w) => w.id));
  const recommended = listings.filter((l) => l.section === "recommended" && !offerIds.has(l.id) && !popularIds.has(l.id) && !wholesaleIds.has(l.id)).slice(0, 4);
  const recentlyViewed = recentIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  const profileName = (() => { try { return JSON.parse(localStorage.getItem("mf_profile"))?.name || "Farmer"; } catch { return "Farmer"; } })();
  const farmPlots = (() => { try { return JSON.parse(localStorage.getItem("mf_plots")) || []; } catch { return []; } })();
  const pendingTasks = farmPlots.reduce((sum, p) => sum + (p.tasks || []).filter((t) => !t.done).length, 0);

  return (
    <PageWrap className="min-h-screen overflow-x-hidden bg-[#F6FAF6] dark:bg-[#181818] pb-24 md:pb-12">
      {/* ==================== DESKTOP TOP NAV ==================== */}
      <header className="hidden md:block sticky top-0 z-40 bg-white/95 dark:bg-[#212422]/95 backdrop-blur-md border-b border-[#DCE6DE] dark:border-[#2F3531]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex items-center gap-2.5 lg:gap-3.5">
          <button onClick={() => { setSelectedCat("All"); setSearch(""); }} className="flex items-center gap-2 flex-shrink-0 text-left">
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="Mana Farming Logo" className="w-9 h-9 rounded-xl shadow-sm" />
            <div>
              <span className="text-sm lg:text-base font-extrabold text-[#15803D] dark:text-[#E9B94E] font-heading tracking-tight block leading-none whitespace-nowrap">
                MANA FARMING
              </span>
              <span className="hidden lg:block text-[10px] text-[#636B66] dark:text-[#9CA3AF] font-body uppercase tracking-wider whitespace-nowrap">
                Grow Better · Trade Smarter
              </span>
            </div>
          </button>

          {/* Location button linking to full India hierarchy */}
          <button
            onClick={() => navigate("/weather")}
            className="flex items-center gap-1.5 bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-2.5 py-1.5 text-left flex-shrink-0 hover:border-[#15803D] whitespace-nowrap"
          >
            <span className="text-sm">📍</span>
            <div>
              <p className="text-[9px] text-[#636B66] uppercase font-bold leading-none">Location</p>
              <p className="text-xs font-bold text-[#252B27] dark:text-white leading-tight">{activeLoc.district}</p>
            </div>
          </button>

          {/* Large Search Bar */}
          <div className="flex-1 min-w-[160px] relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C948E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder={lang === "te" ? "కూరగాయలు, విత్తనాలు వెతకండి..." : "Search products, crops, seeds..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl pl-9 pr-9 py-2 text-xs lg:text-sm font-body outline-none focus:border-[#15803D]"
            />
            <button onClick={startVoiceSearch} title="Voice Search" className={`absolute right-2.5 top-1/2 -translate-y-1/2 text-sm ${listening ? "animate-pulse text-red-500" : "text-[#636B66]"}`}>
              🎤
            </button>
          </div>

          <button
            onClick={() => setLang(lang === "en" ? "te" : "en")}
            className="px-2.5 py-2 rounded-xl border border-[#DCE6DE] dark:border-[#2F3531] text-xs font-bold font-heading flex-shrink-0 whitespace-nowrap"
          >
            {lang === "en" ? "తెలుగు" : "EN"}
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-xl border border-[#DCE6DE] dark:border-[#2F3531] flex items-center justify-center text-sm flex-shrink-0"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <button onClick={() => navigate("/profile")} className="text-xs font-bold font-heading hover:text-[#15803D] flex-shrink-0 whitespace-nowrap">
            Account
          </button>
          <button onClick={() => navigate("/market")} className="text-xs font-bold font-heading hover:text-[#15803D] flex-shrink-0 whitespace-nowrap">
            Orders ({ordersCount})
          </button>
          <button
            onClick={() => navigate("/market")}
            className="bg-[#15803D] text-white px-3 lg:px-4 py-2 rounded-xl text-xs font-bold font-heading flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
          >
            <span>🛒 Cart</span>
            {cartCount > 0 && <span className="bg-[#E9B94E] text-[#252B27] px-1.5 py-0.5 rounded-full text-[10px] font-extrabold">{cartCount}</span>}
          </button>
        </div>
      </header>

      {/* ==================== MOBILE COMPACT TOP BAR ==================== */}
      <header className="md:hidden sticky top-0 z-40 bg-[#15803D] text-white px-4 pt-3 pb-3 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="MF" className="w-8 h-8 rounded-lg" />
            <div>
              <h1 className="text-sm font-extrabold font-heading tracking-tight leading-none">MANA FARMING</h1>
              <button onClick={() => navigate("/weather")} className="text-[10px] text-[#E9B94E] font-semibold mt-0.5 text-left">
                📍 {activeLoc.district}, {activeLoc.pincode} {weatherQuick ? `· ${weatherQuick.temperature_2m}°C` : ""} ›
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/ai")} className="text-[10px] font-bold bg-[#E9B94E] text-[#252B27] px-2.5 py-1.5 rounded-lg">
              ✨ Mana AI
            </button>
            <button onClick={toggleTheme} aria-label="Theme" className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center text-xs">
              {dark ? "☀️" : "🌙"}
            </button>
            <button onClick={() => navigate("/market")} className="relative w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
              <span className="text-sm">🛒</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E9B94E] text-[#252B27] text-[9px] font-extrabold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#636B66]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search products, crops and farming guides..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white text-[#252B27] rounded-xl pl-9 pr-10 py-2.5 text-xs font-body outline-none"
          />
          <button onClick={startVoiceSearch} className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm ${listening ? "animate-pulse text-red-500" : "text-[#636B66]"}`}>
            🎤
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#15803D] text-white text-xs font-bold font-heading px-4 py-2 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      {/* ==================== DESKTOP 3-ZONE / MOBILE SHELL ==================== */}
      <div className="max-w-7xl mx-auto md:px-6 md:pt-5 flex gap-5">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0 space-y-4">
          <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-3 space-y-1">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#636B66] px-2 mb-1.5">Platform</p>
            {[
              { label: "Home Marketplace", path: "/", active: true },
              { label: "All Market Products", path: "/market" },
              { label: "Multiple Farms", path: "/farm" },
              { label: "Student Hub", path: "/students" },
              { label: "Farmer Messages", path: "/messages" },
              { label: "Transport & Storage", path: "/transport" },
              { label: "Crop Research Library", path: "/research" },
              { label: "Weather & Wind", path: "/weather" },
              { label: "Mandi Prices", path: "/mandi" },
              { label: "Seller Centre", path: "/sell" },
              { label: "Crop Doctor 2.0", path: "/scan" },
              { label: "Mana AI (Telugu/EN)", path: "/ai" },
              { label: "Profit & Offer Compare", path: "/profit" },
              { label: "Gov Schemes", path: "/schemes" },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold font-heading transition-colors ${
                  item.active ? "bg-[#15803D] text-white" : "hover:bg-[#F6FAF6] dark:hover:bg-[#181818]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-3 space-y-1">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#636B66] px-2 mb-1.5">Categories</p>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold ${
                  selectedCat === c.id ? "bg-[#16A34A] text-white" : "hover:bg-[#F6FAF6] dark:hover:bg-[#181818]"
                }`}
              >
                <img src={c.img} alt={c.name} className="w-5 h-5 rounded object-cover" />
                <span className="truncate">{c.name}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 px-4 md:px-0 pt-4 md:pt-0 space-y-6">
          {/* Farmer Daily Greeting & Farm Overview */}
          <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A] dark:text-[#E9B94E]">
                Good day, {profileName} · {activeLoc.district}
              </p>
              <h2 className="text-base md:text-lg font-extrabold font-heading mt-0.5">
                What are you growing today?
              </h2>
              <p className="text-xs text-[#636B66] dark:text-[#9CA3AF]">
                {farmPlots.length > 0
                  ? `${farmPlots.length} saved plot(s) · ${pendingTasks} pending farm task(s)`
                  : "Plan crops, check local weather & shop verified farm inputs"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => navigate("/farm")} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] text-xs font-bold px-3.5 py-2.5 rounded-xl">
                🗓️ My Farms ({farmPlots.length})
              </button>
              <button onClick={() => navigate("/students")} className="bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs font-bold px-3.5 py-2.5 rounded-xl">
                🎓 Student Hub
              </button>
              <button onClick={() => navigate("/scan")} className="bg-[#15803D] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl">
                🔬 Crop Doctor
              </button>
            </div>
          </div>

          {/* Easy Access Bilingual Tiles for Farmers, Elders & Students */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              { emoji: "🛒", te: "మార్కెట్", en: "Buy & Sell", path: "/market" },
              { emoji: "🚜", te: "నా పొలాలు", en: "My Farms", path: "/farm" },
              { emoji: "🔬", te: "ఆకు పరీక్ష", en: "Crop Doctor", path: "/scan" },
              { emoji: "🌤️", te: "వాతావరణం", en: "Weather", path: "/weather" },
              { emoji: "🎓", te: "విద్యార్థులు", en: "Student Hub", path: "/students" },
              { emoji: "🎙️", te: "మాట్లాడి అడగండి", en: "Voice Mana AI", path: "/ai" },
            ].map((tile) => (
              <button
                key={tile.path}
                onClick={() => navigate(tile.path)}
                className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] hover:border-[#15803D] rounded-2xl p-3 text-left flex items-center gap-2.5 transition-colors active:scale-[0.98]"
              >
                <span className="w-10 h-10 rounded-xl bg-[#ECF5EE] dark:bg-[#18291F] flex items-center justify-center text-xl flex-shrink-0">
                  {tile.emoji}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#15803D] dark:text-[#86EFAC] truncate">{tile.te}</p>
                  <p className="text-[11px] font-bold text-[#1A1A1A] dark:text-white truncate">{tile.en}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Quick Intelligence Strip (Weather + Crop Research + Mandi + Mana AI) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            <button onClick={() => navigate("/weather")} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-3 text-left hover:border-[#15803D]">
              <p className="text-[10px] font-bold uppercase text-[#16A34A] dark:text-[#E9B94E]">Farm Weather</p>
              <p className="text-sm font-extrabold font-heading mt-0.5">
                {weatherQuick ? `${weatherQuick.temperature_2m}°C · ${weatherQuick.wind_speed_10m} km/h` : `${activeLoc.district} Forecast`}
              </p>
              <p className="text-[10px] text-[#636B66] dark:text-[#9CA3AF]">Wind, rain alerts & advisories →</p>
            </button>
            <button onClick={() => navigate("/research")} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-3 text-left hover:border-[#15803D]">
              <p className="text-[10px] font-bold uppercase text-[#16A34A] dark:text-[#E9B94E]">Crop Research</p>
              <p className="text-sm font-extrabold font-heading mt-0.5">ICAR / KVK Guides</p>
              <p className="text-[10px] text-[#636B66] dark:text-[#9CA3AF]">Calendars, varieties & compare →</p>
            </button>
            <button onClick={() => navigate("/mandi")} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-3 text-left hover:border-[#15803D]">
              <p className="text-[10px] font-bold uppercase text-[#16A34A] dark:text-[#E9B94E]">Mandi Prices</p>
              <p className="text-sm font-extrabold font-heading mt-0.5">AP & TS Markets</p>
              <p className="text-[10px] text-[#636B66] dark:text-[#9CA3AF]">Rates & 7-day price trends →</p>
            </button>
            <button onClick={() => navigate("/ai")} className="bg-[#15803D] text-white rounded-2xl p-3 text-left">
              <p className="text-[10px] font-bold uppercase text-[#E9B94E]">Mana AI</p>
              <p className="text-sm font-extrabold font-heading mt-0.5">Telugu & English</p>
              <p className="text-[10px] text-[#D1E7D8]">Ask by voice, text or photo →</p>
            </button>
          </div>

          {/* Campaign Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden shadow-card" style={{ minHeight: 190 }}>
            <img src={HERO_IMG} alt="Fresh agricultural harvest" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-[#15803D]/75" />
            <div className="relative p-6 md:p-8 max-w-lg text-white">
              <span className="inline-block bg-[#E9B94E] text-[#252B27] text-[10px] font-extrabold font-heading uppercase tracking-wider px-2.5 py-1 rounded-md mb-2">
                Plan · Prepare · Grow · Trade Smarter
              </span>
              <h2 className="text-2xl md:text-3xl font-serif leading-tight">
                Direct Farm Produce, Certified Inputs & Crop Science
              </h2>
              <p className="text-xs md:text-sm text-[#D1E7D8] font-body mt-2">
                Shop verified seeds, fertilizers, vegetables, pulses & tools — backed by district crop research & weather alerts.
              </p>
              <div className="flex flex-wrap gap-2.5 mt-4">
                <button onClick={() => navigate("/market")} className="bg-white text-[#15803D] text-xs font-extrabold font-heading px-4 py-2.5 rounded-xl">
                  Explore Marketplace →
                </button>
                <button onClick={() => navigate("/research")} className="bg-[#16A34A] text-white border border-white/25 text-xs font-bold font-heading px-4 py-2.5 rounded-xl">
                  Crop Research Library
                </button>
              </div>
            </div>
          </div>

          {/* Shop by Category */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base md:text-lg font-extrabold font-heading">Shop by Category</h2>
              {selectedCat !== "All" && (
                <button onClick={() => setSelectedCat("All")} className="text-xs font-bold text-[#15803D] dark:text-[#E9B94E]">
                  Show All
                </button>
              )}
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {CATEGORIES.slice(1).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(selectedCat === cat.id ? "All" : cat.id)}
                  className={`flex-shrink-0 flex flex-col items-center gap-1.5 w-20 p-1.5 rounded-2xl border transition-all ${
                    selectedCat === cat.id ? "border-[#15803D] bg-white dark:bg-[#212422]" : "border-transparent"
                  }`}
                >
                  <img src={cat.img} alt={cat.name} className="w-16 h-16 rounded-2xl object-cover border border-[#DCE6DE] dark:border-[#2F3531]" loading="lazy" />
                  <span className="text-[11px] font-semibold font-body text-center leading-tight line-clamp-2">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Search/Filtered OR Sections */}
          {search || selectedCat !== "All" ? (
            <section>
              <h2 className="text-base md:text-lg font-extrabold font-heading mb-3">
                {selectedCat !== "All" ? selectedCat : `Results for "${search}"`} ({filtered.length})
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                {filtered.map((item) => (
                  <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                ))}
              </div>
            </section>
          ) : (
            <>
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base md:text-lg font-extrabold font-heading">Today's Offers</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#16A34A] dark:text-[#E9B94E]">See all →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {offers.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base md:text-lg font-extrabold font-heading">Popular Products</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#16A34A] dark:text-[#E9B94E]">See all →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {popular.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              </section>

              {/* Crop Research Preview Strip with "Research this crop" CTA */}
              <section className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-base font-extrabold font-heading">Crop Research Library</h2>
                    <p className="text-[11px] text-[#636B66] dark:text-[#9CA3AF]">ICAR/KVK varieties, district calendars & IPM guides</p>
                  </div>
                  <button onClick={() => navigate("/research")} className="text-xs font-bold text-[#15803D] dark:text-[#E9B94E]">All Crops →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {CROP_LIBRARY.slice(0, 4).map((crop) => (
                    <div key={crop.id} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl overflow-hidden flex flex-col">
                      <img src={crop.img} alt={crop.name} className="w-full h-24 object-cover" loading="lazy" />
                      <div className="p-2.5 flex flex-col flex-1">
                        <p className="text-xs font-extrabold font-heading">{crop.name}</p>
                        <p className="text-[10px] text-[#636B66] dark:text-[#9CA3AF] mt-0.5">{crop.duration}</p>
                        <button
                          onClick={() => navigate(`/research?crop=${crop.id}`)}
                          className="mt-2 bg-[#15803D] text-white text-[10px] font-bold py-1.5 rounded-lg"
                        >
                          Research this crop
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base md:text-lg font-extrabold font-heading">Wholesale & Farm Equipment</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#16A34A] dark:text-[#E9B94E]">View deals →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {wholesale.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base md:text-lg font-extrabold font-heading">Recommended Farm Produce & Inputs</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#16A34A] dark:text-[#E9B94E]">Browse all ({listings.length}) →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {recommended.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              </section>

              {recentlyViewed.length > 0 && (
                <section>
                  <h2 className="text-base md:text-lg font-extrabold font-heading mb-3">Recently Viewed</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {recentlyViewed.map((item) => (
                      <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                    ))}
                  </div>
                </section>
              )}

              {/* Farmer Communication & Transport Quick Cards */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button onClick={() => navigate("/messages")} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 text-left hover:border-[#15803D] transition-colors">
                  <p className="caption-3 uppercase text-[#15803D] dark:text-[#E9B94E]">Farmer & Buyer Network</p>
                  <h3 className="title-3 font-semibold mt-1">Direct Messages & Enquiries</h3>
                  <p className="caption-5 text-[#636B66] dark:text-[#9CA3AF] mt-1">Message verified growers, request bulk quotes, and block spam.</p>
                </button>
                <button onClick={() => navigate("/transport")} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 text-left hover:border-[#15803D] transition-colors">
                  <p className="caption-3 uppercase text-[#15803D] dark:text-[#E9B94E]">Supply & Logistics</p>
                  <h3 className="title-3 font-semibold mt-1">Transport & Cold Storage</h3>
                  <p className="caption-5 text-[#636B66] dark:text-[#9CA3AF] mt-1">Find pickup vehicles, refrigerated vans, and storage godowns.</p>
                </button>
              </section>

              <TaglineReveal text="Built for Indian farmers to plan smarter, trade directly, and keep the full value of every harvest." />
            </>
          )}

          {/* Brand Footer with Privacy & Terms */}
          <footer className="border-t border-[#DCE6DE] dark:border-[#2F3531] pt-5 pb-4 flex flex-wrap items-center justify-between gap-3 caption-5 text-[#636B66] dark:text-[#9CA3AF]">
            <span>Mana Farming · Grow Better, Trade Smarter</span>
            <div className="flex gap-4">
              <button onClick={() => notify("Your farm & profile data stays private on your device or authorized account.")} className="hover:underline">Privacy Policy</button>
              <button onClick={() => notify("Mana Farming guides are for agricultural reference. Verify chemical labels with KVK.")} className="hover:underline">Terms of Use</button>
              <button onClick={() => navigate("/messages")} className="hover:underline">Support</button>
            </div>
          </footer>
        </div>
      </div>
    </PageWrap>
  );
}
