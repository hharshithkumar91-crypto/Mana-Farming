import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DEFAULT_LISTINGS, mergeCatalogListings } from "../data/products.js";
import { CROP_LIBRARY } from "../data/crops.js";
import { getSavedLocation } from "../data/locations.js";
import { PageWrap } from "../components/Motion.jsx";
import { TaglineReveal } from "../components/Reveal.jsx";
import { useTheme } from "../themes/useTheme.js";
import { setLang as persistAppLang, t } from "../i18n.js";
import { resolveVoiceCommand } from "../utils/voiceCommand.js";
import ProductCard from "../features/discovery/ProductCard.jsx";
import DiscoveryHeader from "../features/discovery/DiscoveryHeader.jsx";

const HERO_IMG = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=520&fit=crop&q=80";

const ECOSYSTEM_TOPICS = [
  { title: "Mana Plant Scanner (Identify & Count)", kind: "Scanner", path: "/scan", keywords: "scan lens plant identify fruit count growth disease" },
  { title: "Mana AgriVerse 360 & India Explorer", kind: "Explore", path: "/agriverse", keywords: "agriverse anatomy root stem leaf 360 india explorer simulator" },
  { title: "Product Journey & Buyer Demand", kind: "Traceability", path: "/journey", keywords: "passport qr lot origin harvest storage demand buyer" },
  { title: "Field, Water & IoT Intelligence", kind: "Smart Farm", path: "/farm", keywords: "farm water irrigation moisture sensor esp32 iot plot" },
  { title: "Start Farming Wizard", kind: "Onboarding", path: "/start", keywords: "beginner starter plan budget soil crop" },
  { title: "Mana Farming Academy (6 Lessons)", kind: "Academy", path: "/academy", keywords: "learn course soil seeds ipm harvest selling" },
  { title: "District Weather & Wind Alerts", kind: "Climate", path: "/weather", keywords: "rain temperature wind humidity forecast weather" },
  { title: "Mandi Prices & Agmarknet", kind: "Markets", path: "/mandi", keywords: "mandi price msp quintal agmarknet enam" },
  { title: "PM-KISAN, PMFBY, KCC & eNAM", kind: "Schemes", path: "/schemes", keywords: "subsidy scheme insurance credit pmkisan pmfby" },
  { title: "Profit & Buyer Net Return", kind: "Business", path: "/profit", keywords: "profit roi expense transport commission buyer" },
  { title: "Student & Research Collaboration", kind: "Research", path: "/students", keywords: "student experiment trial research note observation" },
];

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export default function Home() {
  const navigate = useNavigate();
  const { isEasyMode, setTheme, themeId } = useTheme();
  const [listings] = useState(() => mergeCatalogListings(readJson("mf_listings", null)) || DEFAULT_LISTINGS);
  const [cart, setCart] = useState(() => readJson("mf_cart", {}));
  const [wishlist, setWishlist] = useState(() => readJson("mf_wishlist", []));
  const [activeLoc] = useState(getSavedLocation);
  const [weatherQuick, setWeatherQuick] = useState(null);
  const [lang, setLang] = useState(() => localStorage.getItem("mf_lang") || "en");
  const [simpleMode, setSimpleMode] = useState(() => localStorage.getItem("mf_simple_mode") === "1");
  const [search, setSearch] = useState("");
  const [listening, setListening] = useState(false);
  const [toast, setToast] = useState("");

  const profile = readJson("mf_profile", {});
  const academyDone = Object.keys(readJson("mf_academy_progress", {})).length;

  useEffect(() => { persistAppLang(lang); }, [lang]);
  useEffect(() => { localStorage.setItem("mf_simple_mode", simpleMode ? "1" : "0"); }, [simpleMode]);

  useEffect(() => {
    const lat = activeLoc.lat || 16.3067;
    const lon = activeLoc.lon || 80.4365;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.current && setWeatherQuick(d.current))
      .catch(() => {});
  }, [activeLoc.lat, activeLoc.lon]);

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

  const startVoiceSearch = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify("Voice search not supported in this browser");
    const rec = new SR();
    rec.lang = lang === "te" ? "te-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      const resolved = resolveVoiceCommand(transcript);
      if (resolved.type === "navigate") {
        notify(`Opening ${resolved.transcript}`);
        navigate(resolved.path);
      } else if (resolved.type === "search") {
        setSearch(resolved.query);
      }
    };
    rec.start();
  };

  const q = search.trim().toLowerCase();
  const filteredListings = listings.filter(
    (item) => !q || item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || item.seller.toLowerCase().includes(q)
  );
  const matchingCrops = q
    ? CROP_LIBRARY.filter((c) => c.name.toLowerCase().includes(q) || c.botanical.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)).slice(0, 4)
    : [];
  const matchingTopics = q
    ? ECOSYSTEM_TOPICS.filter((t) => t.title.toLowerCase().includes(q) || t.keywords.includes(q)).slice(0, 4)
    : [];

  const featuredProducts = listings.filter((l) => l.section === "offer").slice(0, 4);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const spotlight = CROP_LIBRARY[new Date().getDate() % CROP_LIBRARY.length];
  const showEasyBoard = (simpleMode || isEasyMode) && !q;

  return (
    <PageWrap className="min-h-screen overflow-x-hidden bg-[var(--mf-bg)] pb-28 md:pb-12">
      <DiscoveryHeader
        activeLoc={activeLoc}
        weatherQuick={weatherQuick}
        lang={lang}
        onCycleLang={() => setLang(lang === "en" ? "te" : lang === "te" ? "hi" : "en")}
        search={search}
        onSearchChange={setSearch}
        onResetFilters={() => setSearch("")}
        onVoiceSearch={startVoiceSearch}
        listening={listening}
        cartCount={cartCount}
      />

      {toast && (
        <div role="status" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] text-xs font-bold px-4 py-2 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 md:px-6 pt-5 space-y-8">
        {/* Quick mode & workspace bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSimpleMode((s) => !s)}
              className={`text-xs font-bold px-3.5 py-1.5 rounded-full border ${
                simpleMode ? "bg-[var(--mf-gold)] text-[#142318] border-[var(--mf-gold)]" : "mf-input"
              }`}
            >
              {simpleMode ? "Simple Mode: ON" : "Simple Farmer Mode"}
            </button>
            <button
              type="button"
              onClick={() => setTheme(themeId === "farmer-easy" ? "organic-premium" : "farmer-easy")}
              className="text-xs font-bold px-3.5 py-1.5 rounded-full mf-input"
            >
              {themeId === "farmer-easy" ? "Easy Theme: ON" : "Easy Contrast"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate(profile?.signedIn ? "/workspace" : "/profile")}
            className="text-xs font-bold text-[var(--mf-accent)] hover:underline"
          >
            {profile?.signedIn ? `Open ${profile.role || "My"} Workspace →` : "Sign in for Personalised Workspace →"}
          </button>
        </div>

        {showEasyBoard ? (
          <section className="mf-card p-5 md:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--mf-accent)]">
                  Simple Farmer Mode · {activeLoc.district}
                </p>
                <h2 className="text-2xl font-display text-[var(--mf-text)] mt-0.5">
                  Easy daily actions for farming
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSimpleMode(false);
                  if (themeId === "farmer-easy") setTheme("organic-premium");
                }}
                className="mf-btn-secondary text-xs px-4 py-2 rounded-full"
              >
                Open Full Discovery →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { emoji: "🌿", title: "Mana Plant Scanner", te: "మొక్క / పండు స్కానర్", path: "/scan" },
                { emoji: "🚜", title: "My Farms & Water", te: "నా పొలాలు & నీరు", path: "/farm" },
                { emoji: "🎙️", title: "Speak to Mana AI", te: "మాట్లాడి అడగండి", path: "/ai" },
                { emoji: "🎓", title: "Farming Academy", te: "వ్యవసాయ పాఠాలు", path: "/academy" },
                { emoji: "🌦️", title: "Weather & Rain", te: "వాతావరణ సమాచారం", path: "/weather" },
                { emoji: "🛒", title: "Buy & Sell Market", te: "మార్కెట్", path: "/market" },
              ].map((card) => (
                <button
                  key={card.path}
                  type="button"
                  onClick={() => navigate(card.path)}
                  className="mf-surface-alt hover:border-[var(--mf-accent)] p-4 text-left flex items-center gap-3 min-h-[78px]"
                >
                  <span className="w-12 h-12 rounded-2xl bg-[var(--mf-surface)] flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
                    {card.emoji}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[var(--mf-text)]">{card.title}</p>
                    <p className="text-xs font-semibold text-[var(--mf-text-muted)]">{card.te}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* 1. Discovery Hero & Universal Search */}
            <section className="relative rounded-3xl overflow-hidden shadow-card min-h-[280px] md:min-h-[340px] flex items-center">
              <img src={HERO_IMG} alt="Fresh Indian agricultural harvest" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#112417]/95 via-[#112417]/80 to-[#112417]/35" />
              <div className="relative p-6 md:p-10 max-w-2xl text-white space-y-4 w-full">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E9B94E]">
                  MANA FARMING · DISCOVER · LEARN · GROW
                </p>
                <h1 className="text-3xl md:text-5xl font-display leading-[1.08]">
                  {t("heroTitle", lang)}
                </h1>
                <p className="text-xs md:text-sm text-[#E2ECE4] max-w-lg leading-relaxed">
                  {t("heroDesc", lang)} ({activeLoc.district})
                </p>

                <div className="hidden md:flex items-center relative max-w-xl">
                  <input
                    type="text"
                    placeholder={t("searchPlaceholder", lang)}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-white text-[#1E2923] rounded-full pl-5 pr-12 py-3 text-sm outline-none shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={startVoiceSearch}
                    aria-label="Voice search"
                    className={`absolute right-4 text-base ${listening ? "animate-pulse text-red-500" : "text-[#5B6B61]"}`}
                  >
                    🎤
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button type="button" onClick={() => navigate("/scan")} className="bg-[#E9B94E] text-[#1E2923] hover:bg-[#f2c866] text-xs font-extrabold px-5 py-2.5 rounded-full">
                    {t("openScanner", lang)} →
                  </button>
                  <button type="button" onClick={() => navigate("/agriverse")} className="bg-white/15 border border-white/30 text-white hover:bg-white/25 text-xs font-extrabold px-5 py-2.5 rounded-full">
                    {t("exploreIndia", lang)}
                  </button>
                </div>
              </div>
            </section>

            {q ? (
              <section className="space-y-5">
                {matchingCrops.length > 0 && (
                  <div>
                    <h2 className="text-base font-display text-[var(--mf-text)] mb-2.5">Matching Crop Guides ({matchingCrops.length})</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {matchingCrops.map((crop) => (
                        <button key={crop.id} type="button" onClick={() => navigate(`/research?crop=${crop.id}`)} className="mf-card p-3 text-left hover:border-[var(--mf-accent)]">
                          <p className="text-[10px] font-bold uppercase text-[var(--mf-accent)]">{crop.category}</p>
                          <p className="text-xs font-extrabold text-[var(--mf-text)] mt-0.5">{crop.name}</p>
                          <p className="text-[10px] text-[var(--mf-text-muted)] mt-0.5">{crop.duration}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchingTopics.length > 0 && (
                  <div>
                    <h2 className="text-base font-display text-[var(--mf-text)] mb-2.5">Platform Tools, Lessons & Schemes ({matchingTopics.length})</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {matchingTopics.map((topic) => (
                        <button key={topic.path} type="button" onClick={() => navigate(topic.path)} className="bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-3 text-left hover:border-[var(--mf-accent)]">
                          <p className="text-[10px] font-bold uppercase text-[#926B15]">{topic.kind}</p>
                          <p className="text-xs font-extrabold text-[#1E2923] mt-0.5">{topic.title}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h2 className="text-lg font-display text-[var(--mf-text)] mb-3">Market Results ({filteredListings.length})</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {filteredListings.slice(0, 8).map((item) => (
                      <ProductCard key={item.id} item={item} qty={cart[item.id] || 0} wished={wishlist.includes(item.id)} onToggleWish={toggleWish} onAdd={addToCart} onDelta={deltaCart} onOpen={() => navigate("/market", { state: { productId: item.id } })} />
                    ))}
                  </div>
                </div>
              </section>
            ) : (
              <>
                {/* 2. Signature Feature: Mana Plant Scanner */}
                <section className="mf-card p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-[var(--mf-accent)]">
                  <div className="space-y-1.5 max-w-2xl">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--mf-surface-alt)] text-[var(--mf-accent)]">
                      Signature Feature · Identify · Count · Understand · Grow
                    </span>
                    <h2 className="text-xl md:text-2xl font-display text-[var(--mf-text)]">
                      Mana Plant Scanner
                    </h2>
                    <p className="text-xs md:text-sm text-[var(--mf-text-muted)] leading-relaxed">
                      Upload or snap a plant photo to check image quality, identify supported crops, log visible fruits & flowers separately from whole-plant estimates, and connect directly to Crop Universe & Mana AI.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 flex-shrink-0">
                    <button type="button" onClick={() => navigate("/scan")} className="mf-btn-primary text-xs px-5 py-3 rounded-xl">
                      Scan a Plant →
                    </button>
                    <button type="button" onClick={() => navigate("/agriverse")} className="mf-btn-secondary text-xs px-4 py-3 rounded-xl">
                      Plant Science 360
                    </button>
                  </div>
                </section>

                {/* 3. Four Main Feature Shortcuts */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { icon: "🌾", title: "Explore Crops", desc: "Crop Universe, calendars & ICAR guides", path: "/research" },
                    { icon: "🎓", title: "Learn Farming", desc: `${academyDone}/6 bilingual Academy lessons`, path: "/academy" },
                    { icon: "🚜", title: "Manage My Farm", desc: "Field logs, water & Farm Journal", path: "/farm" },
                    { icon: "🛒", title: "Marketplace", desc: "Seeds, produce & buyer demand", path: "/market" },
                  ].map((card) => (
                    <button
                      key={card.path}
                      type="button"
                      onClick={() => navigate(card.path)}
                      className="mf-card p-4 text-left hover:border-[var(--mf-accent)] transition-colors space-y-1.5"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[var(--mf-surface-alt)] flex items-center justify-center text-xl">{card.icon}</span>
                      <h3 className="text-sm font-extrabold text-[var(--mf-text)] font-heading pt-1">{card.title}</h3>
                      <p className="text-xs text-[var(--mf-text-muted)]">{card.desc}</p>
                    </button>
                  ))}
                </section>

                {/* 4. Discover Today — Crop Spotlight & Mana Daily */}
                <section className="mf-card p-4 md:p-5 flex flex-col sm:flex-row items-center gap-4">
                  <img src={spotlight.img} alt={spotlight.name} className="w-full sm:w-32 h-32 rounded-2xl object-cover flex-shrink-0" loading="lazy" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--mf-accent)]">
                      Mana Daily · Crop of the Day (Discover Today)
                    </p>
                    <h2 className="text-lg font-extrabold text-[var(--mf-text)] mt-0.5">
                      {spotlight.name} <span className="text-xs font-normal italic text-[var(--mf-text-muted)]">({spotlight.botanical})</span>
                    </h2>
                    <p className="text-xs text-[var(--mf-text-muted)] line-clamp-2 mt-1">{spotlight.overview}</p>
                    <p className="text-[11px] font-semibold text-[var(--mf-accent)] mt-1.5">
                      Source: {spotlight.source} · Reviewed {spotlight.lastReviewed}
                    </p>
                  </div>
                  <button type="button" onClick={() => navigate(`/research?crop=${spotlight.id}`)} className="mf-btn-primary text-xs px-4 py-2.5 rounded-xl whitespace-nowrap w-full sm:w-auto">
                    Explore Crop →
                  </button>
                </section>

                {/* 5. Beginner Journey & Explore Ecosystem */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-5 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#926B15]">New to Farming?</p>
                      <h2 className="text-lg font-display text-[#1E2923] mt-0.5">Start Your Agriculture Journey</h2>
                      <p className="text-xs text-[#5B6B61] mt-1 leading-relaxed">
                        Use the 3-step startup wizard to match crops to your soil, water source, and district calendar, then practice with Mana Academy.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => navigate("/start")} className="bg-[#1E3D26] text-white text-xs font-bold px-4 py-2 rounded-xl">
                        Start Farming Wizard →
                      </button>
                      <button type="button" onClick={() => navigate("/academy")} className="bg-white border border-[#EED9A1] text-[#1E2923] text-xs font-bold px-4 py-2 rounded-xl">
                        Beginner Lessons
                      </button>
                    </div>
                  </div>

                  <div className="mf-card p-5 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--mf-accent)]">Explore Ecosystem</p>
                      <h2 className="text-lg font-display text-[var(--mf-text)] mt-0.5">Smart Farming, Research & Provenance</h2>
                      <p className="text-xs text-[var(--mf-text-muted)] mt-1 leading-relaxed">
                        Access Digital Farm Twin, Water & ESP32 Telemetry, India Agro-Climatic Explorer, Future Farm Simulator, Product Journey, and Student Research Collaboration.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => navigate("/farm")} className="mf-btn-secondary text-xs px-3.5 py-2 rounded-xl">Field & Water Twin</button>
                      <button type="button" onClick={() => navigate("/journey")} className="mf-btn-secondary text-xs px-3.5 py-2 rounded-xl">Product Journey</button>
                      <button type="button" onClick={() => navigate("/students")} className="mf-btn-secondary text-xs px-3.5 py-2 rounded-xl">Research Notes</button>
                    </div>
                  </div>
                </section>

                {/* 6. Featured Marketplace Preview */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xl font-display text-[var(--mf-text)]">Featured Marketplace</h2>
                    <button type="button" onClick={() => navigate("/market")} className="text-xs font-bold text-[var(--mf-accent)] hover:underline">
                      Browse all ({listings.length}) →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {featuredProducts.map((item) => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        qty={cart[item.id] || 0}
                        wished={wishlist.includes(item.id)}
                        onToggleWish={toggleWish}
                        onAdd={addToCart}
                        onDelta={deltaCart}
                        onOpen={() => navigate("/market", { state: { productId: item.id } })}
                      />
                    ))}
                  </div>
                </section>

                <TaglineReveal text="Built for Indian farmers to plan smarter, trade directly, and keep the full value of every harvest." />
              </>
            )}
          </>
        )}

        <footer className="border-t border-[var(--mf-border)] pt-5 pb-4 flex flex-wrap items-center justify-between gap-3 caption-5 text-[var(--mf-text-muted)]">
          <span>Mana Farming · {t("tagline", lang)}</span>
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={() => navigate("/support?tab=about")} className="hover:underline">{t("about", lang)}</button>
            <button type="button" onClick={() => navigate("/support?tab=privacy")} className="hover:underline">{t("privacy", lang)}</button>
            <button type="button" onClick={() => navigate("/support?tab=terms")} className="hover:underline">{t("terms", lang)}</button>
            <button type="button" onClick={() => navigate("/support?tab=feedback")} className="hover:underline">{t("helpSupport", lang)}</button>
          </div>
        </footer>
      </main>
    </PageWrap>
  );
}
