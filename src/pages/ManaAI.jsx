import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getSavedLocation } from "../data/locations.js";
import { api } from "../api.js";

const AI_BG_IMG = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=280&fit=crop&q=80";

const MENTOR_MODES = [
  { id: "beginner", label: "Beginner Mentor" },
  { id: "crop", label: "Crop Advisor" },
  { id: "soil", label: "Soil & Water" },
  { id: "market", label: "Market & Business" },
];

const QUICK_PROMPTS = [
  { label: "First season plan", q: "I am a beginner. How should I plan my first crop season?" },
  { label: "Paddy care tips", q: "What are the best paddy cultivation tips for my district?" },
  { label: "Cotton pest control", q: "How to control bollworm and pests in cotton crop?" },
  { label: "Water saving tips", q: "How can I save water with drip irrigation?" },
  { label: "Soil health", q: "How to improve soil health using Soil Health Card?" },
  { label: "Selling & profit", q: "How should I compare mandi prices and direct buyer profit?" },
  { label: "తెలుగు సలహా", q: "వరి సాగులో ఎరువుల యాజమాన్యం ఎలా చేయాలి?" },
  { label: "हिन्दी सलाह", q: "धान की खेती में खाद और सिंचाई का सही प्रबंधन कैसे करें?" },
];

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function getContextualResponse(text, loc, lang, mode, farmProfile, plots) {
  const t = text.toLowerCase();
  const place = `${loc.district}, ${loc.state}`;
  const cropLine = farmProfile?.selectedCrop
    ? ` [Saved plot: ${farmProfile.selectedCrop}, ${farmProfile.acres || 1} ac, ${farmProfile.soil || "local"} soil]`
    : plots.length > 0
      ? ` [Saved farms: ${plots.length}, e.g., ${plots[0].crop} (${plots[0].name})]`
      : "";

  if (t.includes("వరి") || t.includes("paddy") || t.includes("rice") || t.includes("धान")) {
    const replyText =
      lang === "te"
        ? `${place}లో వరి సాగు: (1) 21–25 రోజుల నారు నాటండి. (2) Soil Health Card ఆధారంగా నత్రజనిని 3 దఫాలుగా వేయండి. (3) కోతకు 10 రోజుల ముందు నీరు తీసివేయండి.${cropLine}`
        : lang === "hi"
          ? `${place} में धान की खेती: (1) 21–25 दिन की पौध रोपें। (2) मृदा स्वास्थ्य कार्ड के आधार पर नाइट्रोजन को 3 भागों में दें। (3) कटाई से 10 दिन पहले पानी निकालें।${cropLine}`
          : `Paddy guidance for ${place}: (1) Transplant 21–25 day seedlings at 20×15 cm spacing. (2) Split nitrogen across basal, tillering & panicle stages per your Soil Health Card. (3) Drain 10–12 days before harvest.${cropLine}`;
    return { text: replyText, source: "ICAR-IIRR / ANGRAU Reference Mode", confidence: "Offline Reference" };
  }

  if (mode === "beginner" || t.includes("beginner") || t.includes("first season") || t.includes("start")) {
    const replyText =
      lang === "te"
        ? `${place}లో కొత్త రైతు మార్గదర్శి: (1) Start Farming Wizardలో నేల, నీరు, బడ్జెట్ నమోదు చేయండి. (2) భూసార పరీక్ష చేయించి తక్కువ రిస్క్ పంటను ఎంచుకోండి. (3) Mana Academyలోని 6 పాఠాలు పూర్తి చేయండి.${cropLine}`
        : lang === "hi"
          ? `${place} में नए किसान के लिए कदम: (1) Start Farming Wizard में भूमि, पानी और बजट दर्ज करें। (2) मिट्टी जांच के बाद कम जोखिम वाली फसल चुनें। (3) Mana Academy के 6 पाठ पूरे करें।${cropLine}`
          : `Beginner roadmap for ${place}: (1) Save land, soil, water & budget in Start Farming Wizard (/start). (2) Run a Soil Health Card test before buying fertilizers. (3) Complete the 6 lessons in Mana Academy (/academy) and track tasks in My Farms.${cropLine}`;
    return { text: replyText, source: "Mana Farming Beginner Guide", confidence: "Offline Reference" };
  }

  if (t.includes("cotton") || t.includes("pest") || t.includes("bollworm")) {
    return {
      text: `Cotton IPM for ${place}: Install 4–5 pheromone traps/acre around day 45 to monitor Pink Bollworm. Use neem oil (1500 ppm) early and confirm chemical thresholds on official labels or with your local KVK.${cropLine}`,
      source: "ICAR-CICR Pink Bollworm IPM Guide",
      confidence: "Offline Reference",
    };
  }

  if (mode === "soil" || t.includes("water") || t.includes("irrigation") || t.includes("drip") || t.includes("soil") || t.includes("card")) {
    return {
      text: `Soil & Water guidance for ${place} (${farmProfile?.soil || loc.soil || "local soil"} · ${farmProfile?.water || loc.irrigation || "field"}): Apply 2–3 tonnes compost/FYM per acre, match NPK + Zinc/Boron to your Soil Health Card, and check rain/wind alerts in Mana Weather before foliar sprays.`,
      source: "Soil Health Card & PMKSY Guide",
      confidence: "Offline Reference",
    };
  }

  if (mode === "market" || t.includes("mandi") || t.includes("profit") || t.includes("sell") || t.includes("price")) {
    return {
      text: `Market planning for ${place}: Compare Net Return = (Quantity × Price) − Transport − Loading − Commission using Profit Compare (/profit). Verify live mandi rates on Agmarknet/e-NAM and list graded lots in Sell (/sell).${cropLine}`,
      source: "Mana Market Economics Guide",
      confidence: "Offline Reference",
    };
  }

  return {
    text:
      lang === "hi"
        ? `मैं ${place} के लिए फसल चयन, मिट्टी, सिंचाई, कीट प्रबंधन और बिक्री लाभ में मदद कर सकता हूँ। रोग या कीटनाशक मात्रा के लिए KVK या किसान कॉल सेंटर (1800-180-1551) से पुष्टि करें।${cropLine}`
        : lang === "te"
          ? `${place} కోసం పంట ఎంపిక, నేల ఆరోగ్యం, నీటిపారుదల, IPM మరియు అమ్మకాలపై సూచనలు అందిస్తాను. మందుల మోతాదు కోసం KVK లేదా కిసాన్ కాల్ సెంటర్ (1800-180-1551) ని సంప్రదించండి.${cropLine}`
          : `Ready in ${MENTOR_MODES.find((m) => m.id === mode)?.label || "Mentor"} mode for ${place}.${cropLine} Ask about crops, soil, water, IPM pests, or net profit. Confirm chemical treatments with KVK or Kisan Call Centre (1800-180-1551).`,
    source: "Mana AI Reference Mode",
    confidence: "Offline Reference",
  };
}

export default function ManaAI() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeLoc = getSavedLocation();
  const farmProfile = readJson("mf_farm_profile", null);
  const plots = readJson("mf_plots", []);
  const requestedCrop = searchParams.get("crop");

  const [useFarmMemory, setUseFarmMemory] = useState(() => localStorage.getItem("mf_ai_memory") !== "off");
  const [mode, setMode] = useState(farmProfile?.experience === "beginner" ? "beginner" : "crop");
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem("mf_lang");
    return ["te", "hi", "en"].includes(saved) ? saved : "te";
  });
  const [aiServiceStatus, setAiServiceStatus] = useState("checking"); // live | reference
  const [sending, setSending] = useState(false);

  const [messages, setMessages] = useState(() => {
    const saved = readJson("mf_ai_history", null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return [
      {
        id: 0,
        role: "ai",
        text: `నమస్కారం! I am your Mana AI Farming Mentor (${activeLoc.district}, ${activeLoc.state}). Select English, తెలుగు, or हिन्दी above and ask about your crop plan, soil, irrigation, or selling.`,
        source: "ICAR / KVK Reference Mode",
        confidence: "Guidance",
      },
    ];
  });
  const [input, setInput] = useState(() =>
    requestedCrop ? `How should I grow and care for ${requestedCrop} in ${activeLoc.district}?` : ""
  );
  const [listening, setListening] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    localStorage.setItem("mf_ai_history", JSON.stringify(messages.slice(-30)));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleFarmMemory = () => {
    const next = !useFarmMemory;
    setUseFarmMemory(next);
    localStorage.setItem("mf_ai_memory", next ? "on" : "off");
  };

  const send = async (text) => {
    if (!text.trim() || sending) return;
    const clean = text.trim();
    const userMsg = { id: Date.now(), role: "user", text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setSending(true);

    if (api.isConfigured()) {
      try {
        const data = await api.askAi({
          message: clean,
          lang,
          location: activeLoc,
          mentorMode: mode,
          farmProfile: useFarmMemory ? farmProfile : undefined,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        });
        if (data?.reply) {
          const isLive = data.mode === "live_ai_mentor";
          setAiServiceStatus(isLive ? "live" : "reference");
          setMessages((m) => [
            ...m,
            {
              id: Date.now() + 1,
              role: "ai",
              text: data.reply,
              source: isLive ? `${data.provider || "AI Mentor"} · ${(data.sources || []).join(", ")}` : (data.sources?.[0] || "ICAR Reference Mode"),
              confidence: isLive ? "Live AI Response" : "Offline Reference (No LLM key on server)",
            },
          ]);
          setSending(false);
          return;
        }
      } catch (err) {
        console.warn("Backend Mana AI unreachable, falling back to local reference:", err?.message);
      }
    }

    setAiServiceStatus("reference");
    const res = getContextualResponse(
      clean,
      activeLoc,
      lang,
      mode,
      useFarmMemory ? farmProfile : null,
      useFarmMemory ? plots : []
    );
    setMessages((m) => [...m, { id: Date.now() + 1, role: "ai", ...res }]);
    setSending(false);
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    if (/[\u0C00-\u0C7F]/.test(text)) utter.lang = "te-IN";
    else if (/[\u0900-\u097F]/.test(text)) utter.lang = "hi-IN";
    else utter.lang = "en-IN";
    window.speechSynthesis.speak(utter);
  };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Voice input not supported on this browser");
      return;
    }
    const rec = new SR();
    rec.lang = lang === "te" ? "te-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript;
      setInput(t);
      send(t);
    };
    rec.onerror = () => setListening(false);
    rec.start();
  };

  const clearHistory = () => {
    const welcome = [{
      id: Date.now(),
      role: "ai",
      text: `నమస్కారం! Conversation cleared. Active location: ${activeLoc.district}, ${activeLoc.state}.`,
      source: "ICAR / KVK Reference Mode",
      confidence: "Guidance",
    }];
    setMessages(welcome);
    localStorage.setItem("mf_ai_history", JSON.stringify(welcome));
  };

  return (
    <div className="flex flex-col h-screen bg-[#0D1F14] text-[#F3F6F3]">
      {/* Dark-Green Natural Agricultural Header */}
      <header className="relative overflow-hidden border-b border-[#244230] flex-shrink-0">
        <img src={AI_BG_IMG} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <div className="relative bg-[#0D1F14]/85 backdrop-blur-md">
          <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => navigate("/")}
                className="text-xs font-bold text-[#FAF8F2] bg-[#193524] border border-[#2C523B] px-2.5 py-1.5 rounded-xl"
              >
                ← Home
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm font-extrabold font-heading text-white">Mana AI Farming Mentor</h1>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    aiServiceStatus === "live"
                      ? "bg-[#22C55E]/20 text-[#86EFAC] border border-[#22C55E]/40"
                      : "bg-[#E9B94E]/20 text-[#E9B94E] border border-[#E9B94E]/40"
                  }`}>
                    {aiServiceStatus === "live" ? "Live AI Connected" : "Reference Mode"}
                  </span>
                </div>
                <p className="text-[10px] text-[#B7C9BC]">
                  {activeLoc.district}, {activeLoc.state}
                  {useFarmMemory && farmProfile?.selectedCrop ? ` · ${farmProfile.selectedCrop} (${farmProfile.acres} ac)` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={clearHistory} className="text-[10px] font-bold text-[#B7C9BC] hover:text-white px-2 py-1">
                Clear
              </button>
              <div className="flex gap-1 bg-[#15291D] border border-[#244230] p-1 rounded-xl">
                {[
                  { id: "te", label: "తెలుగు" },
                  { id: "hi", label: "हिन्दी" },
                  { id: "en", label: "EN" },
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setLangState(l.id);
                      localStorage.setItem("mf_lang", l.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      lang === l.id ? "bg-[#E9B94E] text-[#142318]" : "text-[#B7C9BC]"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AI Farm Memory Toggle + Mentor Modes */}
          <div className="max-w-3xl mx-auto px-4 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={toggleFarmMemory}
              aria-pressed={useFarmMemory}
              className={`flex-shrink-0 text-[10px] font-bold px-3 py-1.5 rounded-full border transition-colors ${
                useFarmMemory
                  ? "bg-[#E9B94E] text-[#142318] border-[#E9B94E]"
                  : "bg-[#15291D] text-[#9BB2A3] border-[#244230]"
              }`}
            >
              Farm Memory: {useFarmMemory ? "ON" : "OFF"}
            </button>
            {MENTOR_MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex-shrink-0 text-[11px] font-bold px-3 py-1.5 rounded-full border transition-colors ${
                  mode === m.id
                    ? "bg-[#22C55E]/25 text-[#86EFAC] border-[#22C55E]/60"
                    : "bg-[#15291D] border-[#244230] text-[#CFE0D4]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Quick Prompts */}
      <div className="flex-shrink-0 bg-[#122619] border-b border-[#244230]">
        <div className="max-w-3xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p.label}
              onClick={() => send(p.q)}
              className="flex-shrink-0 bg-[#193322] border border-[#2A4B37] text-[#E2ECE4] text-[10px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap hover:border-[#E9B94E]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto max-w-3xl mx-auto w-full px-4 py-4 space-y-3 pb-36">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "bg-[#E9B94E] text-[#142318] font-medium rounded-tr-sm"
                    : "bg-[#15291D] border border-[#244230] text-[#F3F6F3] rounded-tl-sm"
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
                {!isUser && (
                  <div className="mt-2 pt-2 border-t border-[#244230] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#A8BFB0]">
                    <span>📚 {msg.source || "Agronomy Reference"} · {msg.confidence || "Guidance"}</span>
                    <button onClick={() => speakText(msg.text)} className="font-bold text-[#E9B94E]">
                      🔊 Listen
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {sending && (
          <div className="text-xs text-[#A8BFB0] px-2">Preparing farming guidance…</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 bg-[#122619]/95 backdrop-blur-sm border-t border-[#244230]">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder={
                lang === "te"
                  ? "మీ ప్రశ్న టైప్ చేయండి..."
                  : lang === "hi"
                    ? "अपना कृषि प्रश्न लिखें..."
                    : "Ask about crops, soil, pests, or selling..."
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              className="flex-1 bg-[#0D1F14] border border-[#2C523B] text-white placeholder-[#7D9987] rounded-full px-4 py-2.5 text-sm outline-none focus:border-[#E9B94E]"
            />
            <button
              onClick={startVoice}
              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                listening ? "bg-red-600 text-white animate-pulse" : "bg-[#193524] border border-[#2C523B] text-white"
              }`}
              aria-label="Voice input"
            >
              🎤
            </button>
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || sending}
              className="px-4 h-10 bg-[#E9B94E] text-[#142318] rounded-full text-xs font-extrabold disabled:opacity-40"
            >
              {sending ? "..." : "Send"}
            </button>
          </div>
          <p className="text-[10px] text-[#9BB2A3] text-center mt-1.5">
            Guidance only — verify pesticide dosages with official labels or Kisan Call Centre (1800-180-1551).
          </p>
        </div>
      </div>
    </div>
  );
}
