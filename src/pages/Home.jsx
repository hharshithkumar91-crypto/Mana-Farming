import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES, DEFAULT_LISTINGS, mergeCatalogListings } from "../data/products.js";
import { CROP_LIBRARY } from "../data/crops.js";
import { getSavedLocation } from "../data/locations.js";
import { PageWrap, LiftCard } from "../components/Motion.jsx";
import { TaglineReveal } from "../components/Reveal.jsx";
import { getProductImageFallback } from "../utils/productImages.js";

const HERO_IMG = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=520&fit=crop&q=80";

function ProductCard({ item, qty, wished, onToggleWish, onAdd, onDelta, onOpen, compact = false }) {
  const discount = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;

  return (
    <LiftCard className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl overflow-hidden flex flex-col shadow-card">
      <div className="relative cursor-pointer" onClick={() => onOpen(item)}>
        <img
          src={item.img}
          alt={item.title}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = getProductImageFallback(item.category);
          }}
          className={`w-full ${compact ? "h-28" : "h-32 md:h-36"} object-cover bg-[#F4F2EC]`}
          loading="lazy"
        />

        {/* Top pills: organic/discount + wishlist heart */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1">
          {discount > 0 ? (
            <span className="bg-[#1E3D26] text-white text-[9px] font-extrabold font-heading px-2 py-0.5 rounded-full">
              {discount}% OFF
            </span>
          ) : (
            <span className="bg-[#1E3D26]/90 text-white text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full">
              {item.category}
            </span>
          )}
          <button
            type="button"
            aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWish(item.id);
            }}
            className="w-7 h-7 rounded-full bg-white/95 dark:bg-[#1C241F]/95 border border-[#E5E0D4] dark:border-[#2A362E] flex items-center justify-center text-xs shadow-sm"
          >
            <span className={wished ? "text-red-500" : "text-[#5B6B61]"}>{wished ? "♥" : "♡"}</span>
          </button>
        </div>

        {item.verified ? (
          <span className="absolute bottom-2 left-2 bg-[#15803D]/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
            ✓ Verified seller
          </span>
        ) : item.sampleListing ? (
          <span className="absolute bottom-2 left-2 bg-[#FFF8E6]/95 text-[#72551B] text-[9px] font-bold px-2 py-0.5 rounded-full">
            Example listing
          </span>
        ) : null}
      </div>

      <div className="p-3 flex flex-col flex-1">
        <h3
          onClick={() => onOpen(item)}
          className="text-xs md:text-sm font-bold text-[#1E2923] dark:text-white font-heading leading-snug line-clamp-2 cursor-pointer"
        >
          {item.title}
        </h3>
        <p className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF] font-body mt-1 truncate">
          📍 {item.sampleListing ? "Example seller · " + (item.location || "India") : item.seller + " · " + item.location}
        </p>

        <div className="flex items-center gap-1 mt-1.5 text-[10px] text-[#5B6B61] dark:text-[#9CA3AF]">
          {typeof item.rating === "number" && item.reviewsCount > 0 ? (
            <>
              <span className="text-[#D99A1E]">★</span>
              <span className="font-bold text-[#1E2923] dark:text-white">{item.rating.toFixed(1)}</span>
              <span>({item.reviewsCount})</span>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
          <span className="ml-auto font-semibold text-[#15803D] dark:text-[#86EFAC]">
            {item.sampleListing ? "Preview" : `${item.stock} left`}
          </span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2.5 border-t border-[#F2EDE1] dark:border-[#2A362E]">
          <div>
            <span className="text-sm md:text-base font-extrabold text-[#1E3D26] dark:text-white font-heading">
              ₹{item.price}
            </span>
            <span className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF]">/{item.unit}</span>
            {item.mrp > item.price && (
              <span className="text-[10px] text-[#8C948E] line-through ml-1">₹{item.mrp}</span>
            )}
          </div>

          {qty > 0 ? (
            <div className="flex items-center gap-1 bg-[#F2F5F0] dark:bg-[#141A16] border border-[#DCE4D9] dark:border-[#2A362E] rounded-full px-1 py-0.5">
              <button
                onClick={() => onDelta(item.id, -1)}
                aria-label="Decrease quantity"
                className="w-5 h-5 text-[#1E3D26] dark:text-white font-bold text-xs"
              >
                −
              </button>
              <span className="text-xs font-extrabold text-[#1E3D26] dark:text-white w-4 text-center">{qty}</span>
              <button
                onClick={() => onDelta(item.id, 1)}
                aria-label="Increase quantity"
                className="w-5 h-5 bg-[#1E3D26] text-white rounded-full font-bold text-xs"
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={() => onAdd(item.id)}
              aria-label={`Add ${item.title} to cart`}
              className="w-8 h-8 rounded-full bg-[#1E3D26] hover:bg-[#15803D] text-white text-base font-bold flex items-center justify-center active:scale-95 transition-all"
            >
              +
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
    } catch {
      return DEFAULT_LISTINGS;
    }
  });
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_cart")) || {}; } catch { return {}; }
  });
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_wishlist")) || []; } catch { return []; }
  });
  const [recentIds, setRecentIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_recent")) || [1, 2, 5]; } catch { return [1, 2, 5]; }
  });
  const [activeLoc] = useState(getSavedLocation);
  const [weatherQuick, setWeatherQuick] = useState(null);
  const [lang, setLang] = useState(() => localStorage.getItem("mf_lang") || "en");
  const [simpleMode, setSimpleMode] = useState(() => localStorage.getItem("mf_simple_mode") === "1");
  const [largeText, setLargeText] = useState(() => localStorage.getItem("mf_large_text") === "1");
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");
  const [listening, setListening] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("mf_lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("mf_simple_mode", simpleMode ? "1" : "0");
  }, [simpleMode]);

  useEffect(() => {
    localStorage.setItem("mf_large_text", largeText ? "1" : "0");
    document.documentElement.style.fontSize = largeText ? "18px" : "";
    return () => { document.documentElement.style.fontSize = ""; };
  }, [largeText]);

  useEffect(() => {
    const lat = activeLoc.lat || 16.3067;
    const lon = activeLoc.lon || 80.4365;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.current && setWeatherQuick(d.current))
      .catch(() => {});
  }, [activeLoc]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const saveCart = (next) => {
    setCart(next);
    localStorage.setItem("mf_cart", JSON.stringify(next));
  };

  const toggleWish = (id) => {
    const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    setWishlist(next);
    localStorage.setItem("mf_wishlist", JSON.stringify(next));
    notify(next.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
  };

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
  const cartValue = Object.entries(cart).reduce((sum, [id, qty]) => {
    const found = listings.find((l) => String(l.id) === String(id));
    return sum + (found ? found.price * qty : 0);
  }, 0);
  const ordersCount = (() => {
    try { return (JSON.parse(localStorage.getItem("mf_orders")) || []).length; } catch { return 0; }
  })();

  const filtered = listings.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.seller.toLowerCase().includes(q);
    const matchC = selectedCat === "All" || item.category === selectedCat;
    return matchQ && matchC;
  });

  const matchingCrops = search.trim()
    ? CROP_LIBRARY.filter((c) => {
        const q = search.trim().toLowerCase();
        return c.name.toLowerCase().includes(q) || c.botanical.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.overview.toLowerCase().includes(q);
      }).slice(0, 4)
    : [];

  const ECOSYSTEM_TOPICS = [
    { title: "Start Farming Wizard", kind: "Onboarding", path: "/start", keywords: "beginner starter plan budget soil crop" },
    { title: "Mana Farming Academy (6 Lessons)", kind: "Academy", path: "/academy", keywords: "learn course soil seeds ipm harvest selling" },
    { title: "Crop Doctor 2.0 (Leaf Check)", kind: "Health", path: "/scan", keywords: "disease leaf spot pest scan doctor" },
    { title: "District Weather & Wind Alerts", kind: "Climate", path: "/weather", keywords: "rain temperature wind humidity forecast weather" },
    { title: "Mandi Prices & Agmarknet", kind: "Markets", path: "/mandi", keywords: "mandi price msp quintal agmarknet enam" },
    { title: "PM-KISAN, PMFBY, KCC & eNAM", kind: "Schemes", path: "/schemes", keywords: "subsidy scheme insurance credit pmkisan pmfby" },
    { title: "Profit & Buyer Net Return", kind: "Business", path: "/profit", keywords: "profit roi expense transport commission buyer" },
  ];

  const matchingTopics = search.trim()
    ? ECOSYSTEM_TOPICS.filter((t) => {
        const q = search.trim().toLowerCase();
        return t.title.toLowerCase().includes(q) || t.keywords.includes(q);
      }).slice(0, 4)
    : [];

  const offers = listings.filter((l) => l.section === "offer").slice(0, 4);
  const offerIds = new Set(offers.map((o) => o.id));
  const popular = listings.filter((l) => l.section === "popular" && !offerIds.has(l.id)).slice(0, 4);
  const popularIds = new Set(popular.map((p) => p.id));
  const wholesale = listings.filter((l) => l.section === "wholesale" && !offerIds.has(l.id) && !popularIds.has(l.id)).slice(0, 4);
  const wholesaleIds = new Set(wholesale.map((w) => w.id));
  const recommended = listings
    .filter((l) => l.section === "recommended" && !offerIds.has(l.id) && !popularIds.has(l.id) && !wholesaleIds.has(l.id))
    .slice(0, 4);
  const recentlyViewed = recentIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  const profileName = (() => {
    try { return JSON.parse(localStorage.getItem("mf_profile"))?.name || "Farmer"; } catch { return "Farmer"; }
  })();
  const farmPlots = (() => {
    try { return JSON.parse(localStorage.getItem("mf_plots")) || []; } catch { return []; }
  })();
  const pendingTasks = farmPlots.reduce((sum, p) => sum + (p.tasks || []).filter((t) => !t.done).length, 0);
  const academyDone = (() => {
    try { return Object.keys(JSON.parse(localStorage.getItem("mf_academy_progress")) || {}).length; } catch { return 0; }
  })();

  return (
    <PageWrap className="min-h-screen overflow-x-hidden bg-[#FAF8F2] dark:bg-[#141A16] pb-28 md:pb-12">
      {/* ==================== DESKTOP TOP NAV (Editorial Cream Header) ==================== */}
      <header className="hidden md:block sticky top-0 z-40 bg-[#FAF8F2]/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex items-center gap-2.5 lg:gap-3.5">
          <button
            onClick={() => { setSelectedCat("All"); setSearch(""); }}
            className="flex items-center gap-2.5 flex-shrink-0 text-left"
          >
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="Mana Farming Logo" className="w-9 h-9 rounded-xl shadow-sm" />
            <div>
              <span className="text-sm lg:text-base font-extrabold text-[#1E3D26] dark:text-[#E9B94E] font-heading tracking-tight block leading-none whitespace-nowrap">
                MANA FARMING
              </span>
              <span className="hidden lg:block text-[10px] text-[#5B6B61] dark:text-[#9CA3AF] uppercase tracking-wider whitespace-nowrap mt-0.5">
                From Our Farms to Your Home
              </span>
            </div>
          </button>

          {/* Location + Live Weather Pill */}
          <button
            onClick={() => navigate("/weather")}
            className="flex items-center gap-1.5 bg-white dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-full px-3 py-1.5 text-left flex-shrink-0 hover:border-[#1E3D26] whitespace-nowrap"
          >
            <span className="text-xs">📍</span>
            <span className="text-xs font-bold text-[#1E2923] dark:text-white">{activeLoc.district}</span>
            {weatherQuick && (
              <span className="text-[11px] font-semibold text-[#15803D] dark:text-[#86EFAC] pl-1 border-l border-[#E5E0D4] dark:border-[#2A362E]">
                {Math.round(weatherQuick.temperature_2m)}°C
              </span>
            )}
          </button>

          {/* Search Bar */}
          <div className="flex-1 min-w-[160px] relative">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C948E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder={
                lang === "te"
                  ? "కూరగాయలు, విత్తనాలు వెతకండి..."
                  : lang === "hi"
                    ? "ताजी उपज, बीज और कृषि उपकरण खोजें..."
                    : "Search fresh produce, seeds, tools..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-full pl-10 pr-10 py-2 text-xs lg:text-sm outline-none focus:border-[#1E3D26]"
            />
            <button
              onClick={startVoiceSearch}
              title="Voice Search"
              className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm ${listening ? "animate-pulse text-red-500" : "text-[#5B6B61]"}`}
            >
              🎤
            </button>
          </div>

          <button
            onClick={() => setLang(lang === "en" ? "te" : lang === "te" ? "hi" : "en")}
            title="Switch Language (English / Telugu / Hindi)"
            className="px-3 py-1.5 rounded-full border border-[#DDD7C8] dark:border-[#2A362E] bg-white dark:bg-[#141A16] text-xs font-bold flex-shrink-0 whitespace-nowrap"
          >
            {lang === "en" ? "తెలుగు" : lang === "te" ? "हिन्दी" : "EN"}
          </button>
          <button
            onClick={() => setSimpleMode((s) => !s)}
            title="Toggle Simple View for beginners and elders"
            className={`px-3 py-1.5 rounded-full border text-xs font-bold flex-shrink-0 whitespace-nowrap ${
              simpleMode ? "bg-[#E9B94E] text-[#142318] border-[#E9B94E]" : "border-[#DDD7C8] dark:border-[#2A362E] bg-white dark:bg-[#141A16]"
            }`}
          >
            {simpleMode ? "Simple: ON" : "Simple View"}
          </button>
          <button
            onClick={() => setLargeText((v) => !v)}
            aria-label="Toggle large readable text"
            title="Accessibility: Larger text"
            className={`px-2.5 py-1.5 rounded-full border text-xs font-bold flex-shrink-0 ${
              largeText ? "bg-[#1E3D26] text-white border-[#1E3D26]" : "border-[#DDD7C8] dark:border-[#2A362E] bg-white dark:bg-[#141A16]"
            }`}
          >
            A+
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full border border-[#DDD7C8] dark:border-[#2A362E] bg-white dark:bg-[#141A16] flex items-center justify-center text-sm flex-shrink-0"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <button onClick={() => navigate("/profile")} className="text-xs font-bold hover:text-[#1E3D26] flex-shrink-0 whitespace-nowrap">
            Account
          </button>
          <button onClick={() => navigate("/market")} className="text-xs font-bold hover:text-[#1E3D26] flex-shrink-0 whitespace-nowrap">
            Orders ({ordersCount})
          </button>
          <button
            onClick={() => navigate("/market")}
            className="bg-[#1E3D26] hover:bg-[#15803D] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap transition-colors"
          >
            <span>🛒 Cart</span>
            {cartCount > 0 && (
              <span className="bg-[#E9B94E] text-[#1E2923] px-1.5 py-0.5 rounded-full text-[10px] font-extrabold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ==================== MOBILE COMPACT HEADER (Indian Agri App Style) ==================== */}
      <header className="md:hidden sticky top-0 z-40 bg-[#1E3D26] text-white px-4 pt-3 pb-3 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="MF" className="w-8 h-8 rounded-lg flex-shrink-0" />
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold font-heading tracking-tight leading-none">MANA FARMING</h1>
              <button onClick={() => navigate("/weather")} className="text-[10px] text-[#E9B94E] font-semibold mt-0.5 text-left truncate block">
                {weatherQuick ? `${Math.round(weatherQuick.temperature_2m)}°C · ` : ""}📍 {activeLoc.district}, {activeLoc.pincode} ›
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button onClick={() => navigate("/ai")} className="text-[10px] font-bold bg-[#E9B94E] text-[#1E2923] px-2.5 py-1.5 rounded-full">
              Mana AI
            </button>
            <button onClick={toggleTheme} aria-label="Theme" className="w-8 h-8 bg-white/15 rounded-full flex items-center justify-center text-xs">
              {dark ? "☀️" : "🌙"}
            </button>
            <button onClick={() => navigate("/market")} className="relative w-8 h-8 bg-white/15 rounded-full flex items-center justify-center">
              <span className="text-sm">🛒</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E9B94E] text-[#1E2923] text-[9px] font-extrabold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6B61]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search products, seeds, crops..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white text-[#1E2923] rounded-full pl-10 pr-10 py-2.5 text-xs outline-none"
          />
          <button
            onClick={startVoiceSearch}
            className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-sm ${listening ? "animate-pulse text-red-500" : "text-[#5B6B61]"}`}
          >
            🎤
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1E3D26] text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      {/* ==================== DESKTOP 3-ZONE / MOBILE SHELL ==================== */}
      <div className="max-w-7xl mx-auto md:px-6 md:pt-5 flex gap-5">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0 space-y-4">
          <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-3 space-y-1">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B6B61] px-2 mb-1.5">Platform</p>
            {[
              { label: "Home Marketplace", path: "/", active: true },
              { label: "Start Farming Wizard", path: "/start" },
              { label: "Farming Academy", path: "/academy" },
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
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  item.active
                    ? "bg-[#1E3D26] text-white"
                    : "hover:bg-[#FAF8F2] dark:hover:bg-[#141A16] text-[#334139] dark:text-[#D1D5DB]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-3 space-y-1">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B6B61] px-2 mb-1.5">Categories</p>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold ${
                  selectedCat === c.id ? "bg-[#1E3D26] text-white" : "hover:bg-[#FAF8F2] dark:hover:bg-[#141A16]"
                }`}
              >
                <img src={c.img} alt={c.name} className="w-5 h-5 rounded-full object-cover" />
                <span className="truncate">{c.name}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 px-4 md:px-0 pt-4 md:pt-0 space-y-6">
          {/* Mobile Accessibility & Simple Mode Quick Switch */}
          <div className="md:hidden flex items-center justify-between gap-2 bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl px-3.5 py-2">
            <button
              onClick={() => setSimpleMode((s) => !s)}
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                simpleMode ? "bg-[#E9B94E] text-[#142318]" : "bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC]"
              }`}
            >
              {simpleMode ? "Simple Mode: ON" : "Switch to Simple View"}
            </button>
            <button
              onClick={() => setLargeText((v) => !v)}
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                largeText ? "bg-[#1E3D26] text-white border-[#1E3D26]" : "border-[#DDD7C8] dark:border-[#2A362E]"
              }`}
            >
              {largeText ? "Text A+ ON" : "Text A+"}
            </button>
          </div>

          {simpleMode && !search && selectedCat === "All" ? (
            <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-5 md:p-6 space-y-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#15803D] dark:text-[#E9B94E]">
                    Simple Farmer Mode · {activeLoc.district}
                  </p>
                  <h2 className="text-2xl font-display text-[#1E3D26] dark:text-white mt-0.5">
                    Easy actions for daily farming
                  </h2>
                </div>
                <button
                  onClick={() => setSimpleMode(false)}
                  className="text-xs font-bold bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] px-4 py-2 rounded-full"
                >
                  Open Full Platform →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { emoji: "🧭", title: "Start Farming Wizard", te: "కొత్త పంట ప్రణాళిక", path: "/start" },
                  { emoji: "🎓", title: "Farming Academy", te: "వ్యవసాయ పాఠాలు", path: "/academy" },
                  { emoji: "🚜", title: "My Farms & Tasks", te: "నా పొలాలు", path: "/farm" },
                  { emoji: "🎙️", title: "Speak to Mana AI", te: "మాట్లాడి అడగండి", path: "/ai" },
                  { emoji: "🔬", title: "Crop Doctor Scan", te: "ఆకు పరీక్ష", path: "/scan" },
                  { emoji: "🌦️", title: "Weather & Rain", te: "వాతావరణ సమాచారం", path: "/weather" },
                  { emoji: "🛒", title: "Buy & Sell Market", te: "మార్కెట్", path: "/market" },
                  { emoji: "🏛️", title: "Govt Schemes", te: "ప్రభుత్వ పథకాలు", path: "/schemes" },
                ].map((card) => (
                  <button
                    key={card.path}
                    onClick={() => navigate(card.path)}
                    className="bg-[#FAF8F2] dark:bg-[#141A16] border-2 border-[#E5E0D4] dark:border-[#2A362E] hover:border-[#1E3D26] rounded-2xl p-4 text-left flex items-center gap-3 min-h-[76px]"
                  >
                    <span className="w-12 h-12 rounded-2xl bg-white dark:bg-[#1C241F] flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
                      {card.emoji}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#1E3D26] dark:text-white">{card.title}</p>
                      <p className="text-xs font-semibold text-[#5B6B61] dark:text-[#9CA3AF]">{card.te}</p>
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#72551B] bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-3.5">
                Need expert farming help right now? Call India Kisan Call Centre free at <strong>1800-180-1551</strong> or visit your nearest Krishi Vigyan Kendra (KVK).
              </p>
            </section>
          ) : (
            <>
          {/* Editorial Hero Banner with Floating Overlapping Cards (GreenAura Style) */}
          <section className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-card min-h-[260px] md:min-h-[340px]">
              <img src={HERO_IMG} alt="Fresh Indian agricultural harvest" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1E3D26]/92 via-[#1E3D26]/72 to-[#1E3D26]/25" />
              <div className="relative p-6 md:p-10 max-w-xl text-white pb-8 lg:pb-24">
                <p className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.18em] text-[#E9B94E]">
                  Handpicked · Research-Backed · Built for India
                </p>
                <h2 className="text-3xl md:text-5xl font-display leading-[1.08] mt-2">
                  Straight from the farm. Naturally yours.
                </h2>
                <p className="text-xs md:text-sm text-[#E2ECE4] mt-3 max-w-md leading-relaxed">
                  Good day, <strong>{profileName}</strong>. Shop seeds, inputs & farm produce, plan crops for <strong>{activeLoc.district}</strong>, and learn step by step.
                </p>
                <div className="flex flex-wrap gap-2.5 mt-5">
                  <button
                    onClick={() => navigate("/market")}
                    className="bg-white text-[#1E3D26] hover:bg-[#FAF8F2] text-xs font-extrabold px-5 py-2.5 rounded-full transition-colors"
                  >
                    Shop All Products →
                  </button>
                  <button
                    onClick={() => navigate("/start")}
                    className="bg-[#E9B94E] text-[#1E2923] hover:bg-[#f2c866] text-xs font-extrabold px-5 py-2.5 rounded-full transition-colors"
                  >
                    Start Farming Wizard
                  </button>
                </div>
              </div>
            </div>

            {/* Desktop Overlapping Product Shelf */}
            {!search && selectedCat === "All" && (
              <div className="hidden lg:grid grid-cols-4 gap-4 px-5 -mt-20 relative z-10">
                {offers.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    compact
                    qty={cart[item.id] || 0}
                    wished={wishlist.includes(item.id)}
                    onToggleWish={toggleWish}
                    onAdd={addToCart}
                    onDelta={deltaCart}
                    onOpen={openProduct}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Harvest-Gold Action Strip: Orders + Beginner Setup + Academy Progress */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => navigate("/start")}
              className="bg-[#FFF8E6] dark:bg-[#2A2416] border border-[#EED9A1] dark:border-[#4B3F1E] rounded-2xl p-4 text-left hover:border-[#1E3D26] transition-colors flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#926B15] dark:text-[#E9B94E]">New to Farming?</p>
                <p className="text-sm font-extrabold text-[#1E2923] dark:text-white mt-0.5">3-Step Farm Startup Wizard</p>
                <p className="text-[11px] text-[#5B6B61] dark:text-[#D1D5DB] mt-0.5">Match crops to your soil, water & budget</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#1E3D26] text-white flex items-center justify-center text-sm flex-shrink-0">→</span>
            </button>

            <button
              onClick={() => navigate("/academy")}
              className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-4 text-left hover:border-[#1E3D26] transition-colors flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#15803D] dark:text-[#86EFAC]">Learning Tracker</p>
                <p className="text-sm font-extrabold text-[#1E2923] dark:text-white mt-0.5">Mana Farming Academy</p>
                <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">{academyDone}/6 bilingual lessons completed</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] flex items-center justify-center text-base flex-shrink-0">🎓</span>
            </button>

            <button
              onClick={() => navigate(ordersCount > 0 ? "/market" : "/farm")}
              className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-4 text-left hover:border-[#1E3D26] transition-colors flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#15803D] dark:text-[#86EFAC]">
                  {ordersCount > 0 ? "Recent Orders" : "Farm Calendar"}
                </p>
                <p className="text-sm font-extrabold text-[#1E2923] dark:text-white mt-0.5">
                  {ordersCount > 0 ? `${ordersCount} Order(s) Saved` : `${farmPlots.length} Plot(s) · ${pendingTasks} Tasks`}
                </p>
                <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">
                  {ordersCount > 0 ? "Track & manage your orders" : "Log sowing, irrigation & harvests"}
                </p>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] flex items-center justify-center text-base flex-shrink-0">🚜</span>
            </button>
          </section>

          {/* Mana Discovery Spotlight ("Discover Today" backed by Crop Universe) */}
          {(() => {
            const spotlight = CROP_LIBRARY[new Date().getDate() % CROP_LIBRARY.length];
            return (
              <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 flex flex-col sm:flex-row items-center gap-4 shadow-card">
                <img src={spotlight.img} alt={spotlight.name} className="w-full sm:w-28 h-28 rounded-2xl object-cover flex-shrink-0" loading="lazy" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#15803D] dark:text-[#E9B94E]">
                    Discover Today · Crop Universe Spotlight
                  </p>
                  <h3 className="text-base font-extrabold text-[#1E3D26] dark:text-white mt-0.5">
                    {spotlight.name} <span className="text-xs font-normal italic text-[#5B6B61]">({spotlight.botanical})</span>
                  </h3>
                  <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] line-clamp-2 mt-1">{spotlight.overview}</p>
                </div>
                <div className="flex sm:flex-col gap-2 w-full sm:w-auto flex-shrink-0">
                  <button
                    onClick={() => navigate(`/research?crop=${spotlight.id}`)}
                    className="flex-1 bg-[#1E3D26] text-white text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap"
                  >
                    Read Crop DNA →
                  </button>
                  <button
                    onClick={() => navigate("/academy")}
                    className="flex-1 bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap"
                  >
                    Open Academy
                  </button>
                </div>
              </section>
            );
          })()}

          {/* Easy Access Bilingual Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              { emoji: "🛒", te: "మార్కెట్", en: "Buy & Sell", path: "/market" },
              { emoji: "🚜", te: "నా పొలాలు", en: "My Farms", path: "/farm" },
              { emoji: "🔬", te: "ఆకు పరీక్ష", en: "Crop Doctor", path: "/scan" },
              { emoji: "🌤️", te: "వాతావరణం", en: "Weather", path: "/weather" },
              { emoji: "📊", te: "మార్కెట్ ధరలు", en: "Mandi Prices", path: "/mandi" },
              { emoji: "🎙️", te: "మన AI", en: "Voice Mentor", path: "/ai" },
            ].map((tile) => (
              <button
                key={tile.path}
                onClick={() => navigate(tile.path)}
                className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] hover:border-[#1E3D26] rounded-2xl p-3 text-left flex items-center gap-2.5 transition-colors active:scale-[0.98]"
              >
                <span className="w-10 h-10 rounded-xl bg-[#F2F5F0] dark:bg-[#232F27] flex items-center justify-center text-lg flex-shrink-0">
                  {tile.emoji}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#1E3D26] dark:text-[#86EFAC] truncate">{tile.te}</p>
                  <p className="text-[11px] font-bold text-[#1E2923] dark:text-white truncate">{tile.en}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Shop by Category (Clean Circular Cutouts) */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl md:text-2xl font-display text-[#1E3D26] dark:text-white">Shop by Category</h2>
              {selectedCat !== "All" && (
                <button onClick={() => setSelectedCat("All")} className="text-xs font-bold text-[#1E3D26] dark:text-[#E9B94E]">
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
                    selectedCat === cat.id
                      ? "border-[#1E3D26] bg-white dark:bg-[#1C241F] shadow-sm"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#E5E0D4] dark:border-[#2A362E] shadow-sm"
                    loading="lazy"
                  />
                  <span className="text-[11px] font-semibold text-center leading-tight line-clamp-2">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Search/Filtered OR Curated Sections */}
          {search || selectedCat !== "All" ? (
            <section className="space-y-5">
              {matchingCrops.length > 0 && (
                <div>
                  <h2 className="text-base font-display text-[#1E3D26] dark:text-white mb-2.5">
                    Matching Crop Guides ({matchingCrops.length})
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {matchingCrops.map((crop) => (
                      <button
                        key={crop.id}
                        onClick={() => navigate(`/research?crop=${crop.id}`)}
                        className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-3 text-left hover:border-[#1E3D26]"
                      >
                        <p className="text-[10px] font-bold uppercase text-[#15803D] dark:text-[#E9B94E]">{crop.category}</p>
                        <p className="text-xs font-extrabold text-[#1E2923] dark:text-white mt-0.5">{crop.name}</p>
                        <p className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">{crop.duration}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingTopics.length > 0 && (
                <div>
                  <h2 className="text-base font-display text-[#1E3D26] dark:text-white mb-2.5">
                    Platform Tools, Lessons & Schemes ({matchingTopics.length})
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {matchingTopics.map((topic) => (
                      <button
                        key={topic.path}
                        onClick={() => navigate(topic.path)}
                        className="bg-[#FFF8E6] dark:bg-[#232018] border border-[#EED9A1] dark:border-[#4B3F1E] rounded-2xl p-3 text-left hover:border-[#1E3D26]"
                      >
                        <p className="text-[10px] font-bold uppercase text-[#926B15] dark:text-[#E9B94E]">{topic.kind}</p>
                        <p className="text-xs font-extrabold text-[#1E2923] dark:text-white mt-0.5">{topic.title}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h2 className="text-xl font-display text-[#1E3D26] dark:text-white mb-3">
                  {selectedCat !== "All" ? selectedCat : `Market Results for "${search}"`} ({filtered.length})
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {filtered.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      qty={cart[item.id] || 0}
                      wished={wishlist.includes(item.id)}
                      onToggleWish={toggleWish}
                      onAdd={addToCart}
                      onDelta={deltaCart}
                      onOpen={openProduct}
                    />
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <>
              {/* Mobile/Tablet Today's Offers (desktop already shows overlapping shelf above) */}
              <section className="lg:hidden">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-display text-[#1E3D26] dark:text-white">Featured Listings</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#15803D] dark:text-[#E9B94E]">
                    See all →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {offers.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      qty={cart[item.id] || 0}
                      wished={wishlist.includes(item.id)}
                      onToggleWish={toggleWish}
                      onAdd={addToCart}
                      onDelta={deltaCart}
                      onOpen={openProduct}
                    />
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl md:text-2xl font-display text-[#1E3D26] dark:text-white">Popular Farm Products</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#15803D] dark:text-[#E9B94E]">
                    See all →
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {popular.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      qty={cart[item.id] || 0}
                      wished={wishlist.includes(item.id)}
                      onToggleWish={toggleWish}
                      onAdd={addToCart}
                      onDelta={deltaCart}
                      onOpen={openProduct}
                    />
                  ))}
                </div>
              </section>

              {/* Crop Research Preview Strip */}
              <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 md:p-5 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-xl font-display text-[#1E3D26] dark:text-white">Crop Research Library</h2>
                    <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">ICAR / KVK varieties, calendars & IPM guides</p>
                  </div>
                  <button onClick={() => navigate("/research")} className="text-xs font-bold text-[#1E3D26] dark:text-[#E9B94E]">
                    All 16 Crops →
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {CROP_LIBRARY.slice(0, 4).map((crop) => (
                    <div key={crop.id} className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-2xl overflow-hidden flex flex-col">
                      <img src={crop.img} alt={crop.name} className="w-full h-24 object-cover" loading="lazy" />
                      <div className="p-3 flex flex-col flex-1">
                        <p className="text-xs font-extrabold text-[#1E2923] dark:text-white">{crop.name}</p>
                        <p className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">{crop.duration}</p>
                        <button
                          onClick={() => navigate(`/research?crop=${crop.id}`)}
                          className="mt-2 bg-[#1E3D26] text-white text-[10px] font-bold py-1.5 rounded-full"
                        >
                          Research crop
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl md:text-2xl font-display text-[#1E3D26] dark:text-white">Wholesale & Equipment</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#15803D] dark:text-[#E9B94E]">
                    View deals →
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {wholesale.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      qty={cart[item.id] || 0}
                      wished={wishlist.includes(item.id)}
                      onToggleWish={toggleWish}
                      onAdd={addToCart}
                      onDelta={deltaCart}
                      onOpen={openProduct}
                    />
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl md:text-2xl font-display text-[#1E3D26] dark:text-white">Explore More Products</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#15803D] dark:text-[#E9B94E]">
                    Browse all ({listings.length}) →
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {recommended.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      qty={cart[item.id] || 0}
                      wished={wishlist.includes(item.id)}
                      onToggleWish={toggleWish}
                      onAdd={addToCart}
                      onDelta={deltaCart}
                      onOpen={openProduct}
                    />
                  ))}
                </div>
              </section>

              {recentlyViewed.length > 0 && (
                <section>
                  <h2 className="text-xl font-display text-[#1E3D26] dark:text-white mb-3">Recently Viewed</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {recentlyViewed.map((item) => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        qty={cart[item.id] || 0}
                        wished={wishlist.includes(item.id)}
                        onToggleWish={toggleWish}
                        onAdd={addToCart}
                        onDelta={deltaCart}
                        onOpen={openProduct}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* 4-Pillar Trust Strip (GreenAura Editorial Bottom Strip) */}
              <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { icon: "🌱", title: "Direct From Farms", desc: "Connect buyers with growers without hidden layers." },
                  { icon: "📘", title: "ICAR & KVK Grounded", desc: "Practical crop calendars and IPM advisories." },
                  { icon: "📊", title: "Honest Market Data", desc: "Sample previews are clearly marked—no fake prices." },
                  { icon: "🔒", title: "Protected Accounts", desc: "HttpOnly sessions, privacy export & owner controls." },
                ].map((pillar) => (
                  <div
                    key={pillar.title}
                    className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-2xl p-4 space-y-1.5"
                  >
                    <span className="w-9 h-9 rounded-full bg-[#F2F5F0] dark:bg-[#232F27] flex items-center justify-center text-base">
                      {pillar.icon}
                    </span>
                    <h3 className="text-xs font-extrabold text-[#1E3D26] dark:text-white">{pillar.title}</h3>
                    <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF] leading-relaxed">{pillar.desc}</p>
                  </div>
                ))}
              </section>

              <TaglineReveal text="Built for Indian farmers to plan smarter, trade directly, and keep the full value of every harvest." />
            </>
          )}
          </>
          )}

          {/* Brand Footer */}
          <footer className="border-t border-[#E5E0D4] dark:border-[#2A362E] pt-5 pb-4 flex flex-wrap items-center justify-between gap-3 caption-5 text-[#5B6B61] dark:text-[#9CA3AF]">
            <span>Mana Farming · Grow Better, Trade Smarter</span>
            <div className="flex gap-4">
              <button onClick={() => notify("Your private info stays owner-only and exportable under Profile.")} className="hover:underline">Privacy</button>
              <button onClick={() => notify("Guides are for reference. Verify chemical labels with local KVK.")} className="hover:underline">Terms</button>
              <button onClick={() => navigate("/messages")} className="hover:underline">Support</button>
            </div>
          </footer>
        </div>
      </div>

      {/* Floating Sticky Cart Summary Bar on Mobile (Indian Agri App Style) */}
      {cartCount > 0 && (
        <div className="md:hidden fixed bottom-[70px] left-3 right-3 z-40">
          <button
            onClick={() => navigate("/market")}
            className="w-full bg-[#1E3D26] text-white rounded-2xl px-4 py-3 shadow-lg flex items-center justify-between text-xs font-bold"
          >
            <span>{cartCount} item(s) · ₹{cartValue.toLocaleString("en-IN")}</span>
            <span className="bg-[#E9B94E] text-[#1E2923] px-3 py-1 rounded-full">Go to Cart →</span>
          </button>
        </div>
      )}
    </PageWrap>
  );
}
