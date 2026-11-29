import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES, DEFAULT_LISTINGS } from "../data/products.js";
import { PageWrap, LiftCard } from "../components/Motion.jsx";

const HERO_IMG = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=450&fit=crop&q=80";
const LOCATIONS = ["Guntur, AP", "Hyderabad, TS", "Warangal, TS", "Kurnool, AP", "Vijayawada, AP", "Nizamabad, TS"];

function ProductCard({ item, qty, onAdd, onDelta, onOpen }) {
  const discount = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;

  return (
    <LiftCard className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl overflow-hidden flex flex-col">
      <div className="relative cursor-pointer" onClick={() => onOpen(item)}>
        <img src={item.img} alt={item.title} className="w-full h-32 md:h-40 object-cover" loading="lazy" />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-[#B7791F] text-white text-[9px] font-extrabold font-heading px-2 py-0.5 rounded-md">
            {discount}% OFF
          </span>
        )}
        {item.verified && (
          <span className="absolute bottom-2 left-2 bg-[#1B4332]/90 text-white text-[9px] font-bold font-heading px-2 py-0.5 rounded-md">
            ✓ Verified
          </span>
        )}
      </div>

      <div className="p-3 flex flex-col flex-1">
        <p className="text-[10px] text-[#2D6A4F] dark:text-[#74C69D] font-semibold font-body uppercase tracking-wide">
          {item.category}
        </p>
        <h3
          onClick={() => onOpen(item)}
          className="text-xs md:text-sm font-bold text-[#1A1A1A] dark:text-white font-heading leading-snug line-clamp-2 mt-0.5 cursor-pointer"
        >
          {item.title}
        </h3>
        <p className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] font-body mt-0.5 truncate">
          {item.seller} · {item.location}
        </p>

        <div className="flex items-center gap-1 mt-1">
          <span className="text-xs text-[#B7791F]">★</span>
          <span className="text-[11px] font-bold text-[#1A1A1A] dark:text-white">{item.rating}</span>
          <span className="text-[10px] text-[#9CA3AF]">({item.reviewsCount})</span>
          <span className="text-[10px] text-[#2D6A4F] dark:text-[#74C69D] ml-auto font-medium">{item.stock} left</span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2.5">
          <div>
            <span className="text-sm md:text-base font-extrabold text-[#1A1A1A] dark:text-white font-heading">₹{item.price}</span>
            <span className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">/{item.unit}</span>
            {item.mrp > item.price && (
              <span className="text-[10px] text-[#9CA3AF] line-through ml-1">₹{item.mrp}</span>
            )}
          </div>

          {qty > 0 ? (
            <div className="flex items-center gap-1.5 bg-[#E9F2EC] dark:bg-[#1E3529] rounded-lg px-1.5 py-1">
              <button onClick={() => onDelta(item.id, -1)} className="w-5 h-5 text-[#1B4332] dark:text-white font-bold text-xs">−</button>
              <span className="text-xs font-extrabold text-[#1B4332] dark:text-white w-4 text-center">{qty}</span>
              <button onClick={() => onDelta(item.id, 1)} className="w-5 h-5 bg-[#1B4332] text-white rounded font-bold text-xs">+</button>
            </div>
          ) : (
            <button
              onClick={() => onAdd(item.id)}
              className="bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-[11px] font-bold font-heading px-3 py-1.5 rounded-lg active:scale-95 transition-all"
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
      return saved && saved.length > 0 ? saved : DEFAULT_LISTINGS;
    } catch { return DEFAULT_LISTINGS; }
  });
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_cart")) || {}; } catch { return {}; }
  });
  const [recentIds, setRecentIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_recent")) || [1, 2, 5]; } catch { return [1, 2, 5]; }
  });
  const [location, setLocation] = useState(() => localStorage.getItem("mf_location") || LOCATIONS[0]);
  const [lang, setLang] = useState(() => localStorage.getItem("mf_lang") || "en");
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");
  const [listening, setListening] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => { localStorage.setItem("mf_location", location); }, [location]);
  useEffect(() => { localStorage.setItem("mf_lang", lang); }, [lang]);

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

  const offers = listings.filter((l) => l.section === "offer" || l.mrp > l.price).slice(0, 4);
  const popular = listings.filter((l) => l.rating >= 4.6).slice(0, 4);
  const wholesale = listings.filter((l) => l.section === "wholesale" || l.minOrder >= 3).slice(0, 4);
  const recentlyViewed = recentIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  return (
    <PageWrap className="min-h-screen bg-[#FEFDF8] dark:bg-[#0F1713] pb-24 md:pb-12">
      {/* ==================== DESKTOP TOP NAV ==================== */}
      <header className="hidden md:block sticky top-0 z-40 bg-white/95 dark:bg-[#16201B]/95 backdrop-blur-md border-b border-[#E8E2D6] dark:border-[#26352D]">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-4">
          {/* Brand Logo */}
          <button onClick={() => { setSelectedCat("All"); setSearch(""); }} className="flex items-center gap-2.5 flex-shrink-0 text-left">
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="Mana Farming Logo" className="w-10 h-10 rounded-xl shadow-sm" />
            <div>
              <span className="text-base font-extrabold text-[#1B4332] dark:text-[#74C69D] font-heading tracking-tight block leading-none">
                MANA FARMING
              </span>
              <span className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] font-body uppercase tracking-wider">
                Grow Better · Trade Smarter
              </span>
            </div>
          </button>

          {/* Location Selector */}
          <div className="flex items-center gap-1.5 bg-[#F7F4ED] dark:bg-[#1E2B24] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2 flex-shrink-0">
            <span className="text-xs">📍</span>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-label="Delivery location"
              className="bg-transparent text-xs font-bold text-[#1A1A1A] dark:text-white font-heading outline-none cursor-pointer"
            >
              {LOCATIONS.map((loc) => <option key={loc} value={loc} className="text-black">{loc}</option>)}
            </select>
          </div>

          {/* Large Search Bar */}
          <div className="flex-1 relative">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder={lang === "te" ? "కూరగాయలు, విత్తనాలు, ఎరువులు వెతకండి..." : "Search vegetables, fruits, pulses, seeds, fertilizers, tools..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl pl-10 pr-10 py-2.5 text-sm font-body outline-none focus:border-[#1B4332]"
            />
            <button onClick={startVoiceSearch} title="Voice Search" className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm ${listening ? "animate-pulse text-red-500" : "text-[#6B7280]"}`}>
              🎤
            </button>
          </div>

          {/* Language & Theme */}
          <button
            onClick={() => setLang(lang === "en" ? "te" : "en")}
            className="px-3 py-2 rounded-xl border border-[#E8E2D6] dark:border-[#26352D] text-xs font-bold font-heading hover:bg-[#F7F4ED] dark:hover:bg-[#1E2B24]"
          >
            {lang === "en" ? "తెలుగు" : "EN"}
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Toggle Light/Dark theme"
            className="w-9 h-9 rounded-xl border border-[#E8E2D6] dark:border-[#26352D] flex items-center justify-center text-sm hover:bg-[#F7F4ED] dark:hover:bg-[#1E2B24]"
          >
            {dark ? "☀️" : "🌙"}
          </button>

          {/* Account, Orders, Cart */}
          <button onClick={() => navigate("/profile")} className="text-xs font-bold text-[#1A1A1A] dark:text-white font-heading hover:text-[#1B4332]">
            Account
          </button>
          <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#1A1A1A] dark:text-white font-heading hover:text-[#1B4332]">
            Orders ({ordersCount})
          </button>
          <button
            onClick={() => navigate("/market")}
            className="bg-[#1B4332] text-white px-4 py-2 rounded-xl text-xs font-bold font-heading flex items-center gap-2"
          >
            <span>🛒 Cart</span>
            {cartCount > 0 && <span className="bg-[#D4A843] text-[#1A1A1A] px-1.5 py-0.5 rounded-full text-[10px] font-extrabold">{cartCount}</span>}
          </button>
        </div>
      </header>

      {/* ==================== MOBILE COMPACT TOP BAR ==================== */}
      <header className="md:hidden sticky top-0 z-40 bg-[#1B4332] text-white px-4 pt-3 pb-3 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="MF" className="w-8 h-8 rounded-lg bg-white/10" />
            <div>
              <h1 className="text-sm font-extrabold font-heading tracking-tight leading-none">MANA FARMING</h1>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Location"
                className="bg-transparent text-[10px] text-[#D1E7D8] font-body outline-none mt-0.5"
              >
                {LOCATIONS.map((loc) => <option key={loc} value={loc} className="text-black">📍 {loc}</option>)}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === "en" ? "te" : "en")} className="text-[10px] font-bold bg-white/15 px-2.5 py-1.5 rounded-lg">
              {lang === "en" ? "తెలుగు" : "EN"}
            </button>
            <button onClick={toggleTheme} aria-label="Theme" className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center text-xs">
              {dark ? "☀️" : "🌙"}
            </button>
            <button onClick={() => navigate("/market")} className="relative w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
              <span className="text-sm">🛒</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#D4A843] text-[#1A1A1A] text-[9px] font-extrabold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Full-width Search with Voice */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search vegetables, seeds, fertilizers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white text-[#1A1A1A] rounded-xl pl-9 pr-10 py-2.5 text-xs font-body outline-none"
          />
          <button onClick={startVoiceSearch} className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm ${listening ? "animate-pulse text-red-500" : "text-[#6B7280]"}`}>
            🎤
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1B4332] text-white text-xs font-bold font-heading px-4 py-2 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      {/* ==================== MAIN SHELL (DESKTOP SIDEBAR + CONTENT) ==================== */}
      <div className="max-w-7xl mx-auto md:px-6 md:pt-5 flex gap-6">
        {/* Desktop Left Category Sidebar */}
        <aside className="hidden md:block w-60 flex-shrink-0 space-y-4">
          <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF] font-heading px-2 mb-2">
              Categories
            </h2>
            <div className="space-y-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold font-heading transition-all ${
                    selectedCat === c.id
                      ? "bg-[#1B4332] text-white"
                      : "text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F7F4ED] dark:hover:bg-[#1E2B24]"
                  }`}
                >
                  <img src={c.img} alt={c.name} className="w-6 h-6 rounded-lg object-cover flex-shrink-0" />
                  <span className="truncate">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Smart Agri Links */}
          <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-3 space-y-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF] font-heading px-2 mb-2">
              Farmer Services
            </h2>
            {[
              { label: "Sell Your Produce", path: "/sell", icon: "🏪" },
              { label: "Mana AI (Telugu/EN)", path: "/ai", icon: "✨" },
              { label: "Live Mandi Prices", path: "/mandi", icon: "📊" },
              { label: "Plant Doctor Scan", path: "/scan", icon: "🔬" },
              { label: "Crop Advisor", path: "/advisor", icon: "🌱" },
              { label: "Profit Calculator", path: "/profit", icon: "💰" },
              { label: "Gov Schemes", path: "/schemes", icon: "🏛️" },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F7F4ED] dark:hover:bg-[#1E2B24] font-heading"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Marketplace Content */}
        <div className="flex-1 min-w-0 px-4 md:px-0 pt-4 md:pt-0 space-y-6">
          {/* Mobile Quick Order & Smart Tools Card */}
          <div className="md:hidden bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🚚</span>
              <div>
                <p className="text-xs font-bold font-heading">View Recent Orders ({ordersCount})</p>
                <p className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">Track delivery & download invoices</p>
              </div>
            </div>
            <button onClick={() => navigate("/market")} className="bg-[#1B4332] text-white text-[11px] font-bold font-heading px-3 py-1.5 rounded-xl">
              Track →
            </button>
          </div>

          {/* Campaign Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden shadow-card" style={{ minHeight: 190 }}>
            <img src={HERO_IMG} alt="Fresh agricultural harvest" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1B4332]/90 via-[#1B4332]/65 to-transparent" />
            <div className="relative p-6 md:p-8 max-w-lg text-white">
              <span className="inline-block bg-[#D4A843] text-[#1A1A1A] text-[10px] font-extrabold font-heading uppercase tracking-wider px-2.5 py-1 rounded-md mb-2">
                Season Harvest Sale · Use FARM10
              </span>
              <h2 className="text-2xl md:text-3xl font-serif leading-tight">
                Direct Farm Produce & Certified Agri Inputs
              </h2>
              <p className="text-xs md:text-sm text-[#D1E7D8] font-body mt-2">
                Vegetables, fruits, pulses, seeds, fertilizers & farm equipment delivered straight from verified sellers.
              </p>
              <div className="flex flex-wrap gap-2.5 mt-4">
                <button onClick={() => navigate("/market")} className="bg-white text-[#1B4332] text-xs font-extrabold font-heading px-4 py-2.5 rounded-xl">
                  Shop Marketplace →
                </button>
                <button onClick={() => navigate("/sell")} className="bg-[#2D6A4F] text-white border border-white/25 text-xs font-bold font-heading px-4 py-2.5 rounded-xl">
                  + Sell Produce
                </button>
              </div>
            </div>
          </div>

          {/* Shop by Category (Real Photos) */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base md:text-lg font-extrabold font-heading">Shop by Category</h2>
              {selectedCat !== "All" && (
                <button onClick={() => setSelectedCat("All")} className="text-xs font-bold text-[#1B4332] dark:text-[#74C69D]">
                  Reset Filter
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
                      ? "border-[#1B4332] bg-[#E9F2EC] dark:bg-[#1E3529]"
                      : "border-transparent"
                  }`}
                >
                  <img src={cat.img} alt={cat.name} className="w-16 h-16 rounded-2xl object-cover border border-[#E8E2D6] dark:border-[#26352D]" loading="lazy" />
                  <span className="text-[11px] font-semibold font-body text-center leading-tight line-clamp-2">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Search / Category Filtered Results OR Curated Sections */}
          {search || selectedCat !== "All" ? (
            <section>
              <h2 className="text-base md:text-lg font-extrabold font-heading mb-3">
                {selectedCat !== "All" ? selectedCat : `Results for "${search}"`} ({filtered.length})
              </h2>
              {filtered.length === 0 ? (
                <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-8 text-center">
                  <p className="text-sm font-bold font-heading">No matching products found</p>
                  <button onClick={() => { setSearch(""); setSelectedCat("All"); }} className="mt-3 text-xs font-bold text-[#1B4332] dark:text-[#74C69D]">
                    Show all products
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                  {filtered.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Today's Offers */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base md:text-lg font-extrabold font-heading">Today's Offers</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#2D6A4F] dark:text-[#74C69D]">See all →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {offers.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              </section>

              {/* Popular Products */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base md:text-lg font-extrabold font-heading">Popular Products</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#2D6A4F] dark:text-[#74C69D]">See all →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {popular.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              </section>

              {/* Wholesale & Equipment Deals */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base md:text-lg font-extrabold font-heading">Wholesale & Farm Equipment</h2>
                  <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#2D6A4F] dark:text-[#74C69D]">View deals →</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {wholesale.map((item) => (
                    <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} onAdd={addToCart} onDelta={deltaCart} onOpen={openProduct} />
                  ))}
                </div>
              </section>

              {/* Recently Viewed */}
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
            </>
          )}

          {/* Smart Farming Tools Strip (Mobile + Desktop) */}
          <section className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-4">
            <h2 className="text-sm font-extrabold font-heading mb-3">Smart Agriculture Services</h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
              {[
                { label: "Mana AI", icon: "✨", path: "/ai" },
                { label: "Mandi Prices", icon: "📊", path: "/mandi" },
                { label: "Plant Doctor", icon: "🔬", path: "/scan" },
                { label: "Crop Advisor", icon: "🌱", path: "/advisor" },
                { label: "Profit Calc", icon: "💰", path: "/profit" },
                { label: "Gov Schemes", icon: "🏛️", path: "/schemes" },
              ].map((t) => (
                <button
                  key={t.path}
                  onClick={() => navigate(t.path)}
                  className="bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl py-3 px-2 flex flex-col items-center gap-1 hover:border-[#1B4332] transition-colors"
                >
                  <span className="text-xl">{t.icon}</span>
                  <span className="text-[11px] font-semibold font-heading">{t.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageWrap>
  );
}
