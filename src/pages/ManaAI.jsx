import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getSavedLocation } from "../data/locations.js";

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
  { label: "Telugu advice", q: "వరి సాగులో ఎరువుల యాజమాన్యం ఎలా చేయాలి?" },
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
    ? ` Your saved plot plan focuses on ${farmProfile.selectedCrop} (${farmProfile.acres || 1} ac, ${farmProfile.soil || "local"} soil, ${farmProfile.water || "field"} water).`
    : plots.length > 0
      ? ` You have ${plots.length} saved plot(s), including ${plots[0].crop} (${plots[0].name}).`
      : "";

  if (t.includes("వరి") || t.includes("paddy") || t.includes("rice")) {
    return {
      text: lang === "te"
        ? `${place} ప్రాంతంలో వరి సాగు: (1) 21–25 రోజుల నారును నాటండి. (2) భూసార పరీక్ష (Soil Health Card) ఆధారంగా నత్రజనిని 3 దఫాలుగా వేయండి. (3) కోతకు 10 రోజుల ముందు నీరు తీసివేయండి.${cropLine}`
        : `Paddy guidance for ${place}: (1) Transplant 21–25 day seedlings at 20×15 cm spacing. (2) Split nitrogen across basal, active tillering & panicle initiation guided by your Soil Health Card. (3) Drain field 10–12 days before harvest.${cropLine}`,
      source: "ICAR-IIRR / ANGRAU & PJTSAU Package of Practices",
      confidence: "Reference Guide",
    };
  }
  if (mode === "beginner" || t.includes("beginner") || t.includes("first season") || t.includes("start")) {
    return {
      text: lang === "te"
        ? `${place}లో కొత్త రైతు కోసం 4 దశలు: (1) Start Farming Wizardలో నేల, నీరు, బడ్జెట్ నమోదు చేయండి. (2) భూసార పరీక్ష చేయించి తక్కువ ఖర్చుతో సాగు అయ్యే పంటను ఎంచుకోండి. (3) Mana Academyలోని 6 పాఠాలు పూర్తి చేయండి. (4) ప్రతి ఖర్చును డైరీలో రాయండి.${cropLine}`
        : `Beginner roadmap for ${place}: (1) Set land size, soil, water & budget in the Start Farming Wizard (/start). (2) Run a Soil Health Card test before buying fertilizers. (3) Complete the 6 short bilingual lessons in Mana Academy (/academy). (4) Track sowing tasks and input costs in My Farms.${cropLine}`,
      source: "Mana Farming Beginner Guide",
      confidence: "Local Planning Context",
    };
  }
  if (t.includes("cotton") || t.includes("pest") || t.includes("bollworm")) {
    return {
      text: `Cotton IPM for ${place}: Install pheromone traps at 45 days after sowing to monitor Pink Bollworm. Use neem oil (1500 ppm) early and spray chemical control only when Economic Threshold Level (ETL) is crossed as verified on the official label or by your local KVK.${cropLine}`,
      source: "ICAR-CICR Pink Bollworm IPM Advisory",
      confidence: "Reference Guide",
    };
  }
  if (mode === "soil" || t.includes("water") || t.includes("irrigation") || t.includes("drip") || t.includes("soil") || t.includes("card")) {
    return {
      text: `Soil & Water advice for ${place} (${farmProfile?.soil || loc.soil || "local soil"} · ${farmProfile?.water || loc.irrigation || "field"}): Apply 2–3 tonnes FYM/compost per acre before sowing, match NPK + Zinc/Boron strictly to your Soil Health Card, and check rain/wind alerts in Mana Weather before foliar sprays or top-dressing.`,
      source: "Soil Health Card & PMKSY Guide",
      confidence: "Location & Farm Context",
    };
  }
  if (mode === "market" || t.includes("mandi") || t.includes("profit") || t.includes("sell") || t.includes("price")) {
    return {
      text: `Market strategy for ${place}: Always compare Net Return = (Quantity × Price) − Transport − Loading − Commission. Use Mana Profit Compare (/profit) before booking a lorry, check Agmarknet/e-NAM daily rates, and list cleaned/graded lots directly in Sell (/sell).${cropLine}`,
      source: "Mana Farming Market Economics Guide",
      confidence: "Business Planning Reference",
    };
  }
  if (t.includes("subsidy") || t.includes("scheme") || t.includes("pm-kisan")) {
    return {
      text: `Key schemes for farmers in ${loc.state}: (1) PM-KISAN ₹6,000/yr, (2) PMFBY crop insurance, (3) Kisan Credit Card up to ₹3L at subsidised interest, (4) PMKSY drip irrigation subsidy. Check eligibility in the Schemes section.`,
      source: "Ministry of Agriculture & Farmers Welfare",
      confidence: "Official Scheme Overview",
    };
  }
  return {
    text: `I am ready in ${MENTOR_MODES.find((m) => m.id === mode)?.label || "Mentor"} mode for ${place}.${cropLine} Ask about crop calendars, soil/irrigation, IPM pest control, selling & profit, or government schemes. For exact chemical dosages or urgent diseases, use Crop Doctor or call Kisan Call Centre (1800-180-1551).`,
    source: "Mana AI Guidance (Always verify dosages with KVK)",
    confidence: "General Guidance",
  };
}

export default function ManaAI() {
  const navigate = useNavigate();
  const activeLoc = getSavedLocation();
  const farmProfile = readJson("mf_farm_profile", null);
  const plots = readJson("mf_plots", []);

  const [mode, setMode] = useState(farmProfile?.experience === "beginner" ? "beginner" : "crop");
  const [lang, setLangState] = useState(() => localStorage.getItem("mf_lang") || "te");
  const [messages, setMessages] = useState(() => {
    const saved = readJson("mf_ai_history", null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return [
      {
        id: 0,
        role: "ai",
        text: `నమస్కారం! I am your Mana AI Farming Mentor (${activeLoc.district}, ${activeLoc.state}).${
          farmProfile?.selectedCrop ? ` Using your farm plan: ${farmProfile.selectedCrop} (${farmProfile.acres} ac).` : ""
        } Choose a mentor mode above and ask in Telugu or English.`,
        source: "ICAR / KVK Reference Mode",
        confidence: "Guidance",
      },
    ];
  });
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    localStorage.setItem("mf_ai_history", JSON.stringify(messages.slice(-30)));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    if (!text.trim()) return;
    const clean = text.trim();
    setMessages((m) => [...m, { id: Date.now(), role: "user", text: clean }]);
    setInput("");

    const apiBase = import.meta.env.VITE_API_URL;
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/v1/ai`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: clean,
            lang,
            location: activeLoc,
            mentorMode: mode,
            farmProfile: farmProfile || undefined,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.reply) {
            setMessages((m) => [
              ...m,
              { id: Date.now() + 1, role: "ai", text: data.reply, source: data.mode || "Backend AI", confidence: "API" },
            ]);
            return;
          }
        }
      } catch (err) {
        console.warn("Backend Mana AI unreachable, falling back to local reference:", err?.message);
      }
    }

    setTimeout(() => {
      const res = getContextualResponse(clean, activeLoc, lang, mode, farmProfile, plots);
      setMessages((m) => [...m, { id: Date.now() + 1, role: "ai", ...res }]);
    }, 350);
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = /[\u0C00-\u0C7F]/.test(text) ? "te-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
  };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Voice input not supported on this browser");
      return;
    }
    const rec = new SR();
    rec.lang = lang === "te" ? "te-IN" : "en-IN";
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
      text: `నమస్కారం! Conversation cleared. Active context: ${activeLoc.district}, ${activeLoc.state}.`,
      source: "ICAR / KVK Reference Mode",
      confidence: "Guidance",
    }];
    setMessages(welcome);
    localStorage.setItem("mf_ai_history", JSON.stringify(welcome));
  };

  return (
    <div className="flex flex-col h-screen bg-[#FAF8F2] dark:bg-[#141A16]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1C241F] border-b border-[#E5E0D4] dark:border-[#2A362E] flex-shrink-0">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/")}
              className="text-xs font-bold text-[#1E3D26] dark:text-[#E9B94E] bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] px-2.5 py-1.5 rounded-xl"
            >
              ← Home
            </button>
            <div>
              <h1 className="text-sm font-extrabold font-heading text-[#1E3D26] dark:text-white">Mana AI Farming Mentor</h1>
              <p className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF]">
                Context: <strong>{activeLoc.district}, {activeLoc.state}</strong>
                {farmProfile?.selectedCrop ? ` · ${farmProfile.selectedCrop}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={clearHistory} className="text-[10px] font-bold text-[#5B6B61] hover:text-red-600 px-2 py-1">
              Clear
            </button>
            <div className="flex gap-1 bg-[#F2F5F0] dark:bg-[#141A16] p-1 rounded-xl">
              {["te", "en"].map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLangState(l);
                    localStorage.setItem("mf_lang", l);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    lang === l ? "bg-[#1E3D26] text-white" : "text-[#5B6B61]"
                  }`}
                >
                  {l === "te" ? "తెలుగు" : "EN"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mentor Modes + Farm Context Badge */}
        <div className="max-w-3xl mx-auto px-4 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {farmProfile?.selectedCrop && (
            <span className="flex-shrink-0 text-[10px] font-bold bg-[#FFF8E6] text-[#72551B] border border-[#EED9A1] px-2.5 py-1 rounded-full">
              Using farm context
            </span>
          )}
          {MENTOR_MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`flex-shrink-0 text-[11px] font-bold px-3 py-1.5 rounded-full border transition-colors ${
                mode === m.id
                  ? "bg-[#1E3D26] text-white border-[#1E3D26]"
                  : "bg-[#FAF8F2] dark:bg-[#141A16] border-[#DDD7C8] dark:border-[#2A362E] text-[#334139] dark:text-[#D1D5DB]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      {/* Quick Prompts */}
      <div className="flex-shrink-0 bg-white/80 dark:bg-[#1C241F]/80 border-b border-[#E5E0D4] dark:border-[#2A362E]">
        <div className="max-w-3xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p.label}
              onClick={() => send(p.q)}
              className="flex-shrink-0 bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] text-[#334139] dark:text-[#D1D5DB] text-[10px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap"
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
                    ? "bg-[#1E3D26] text-white rounded-tr-sm"
                    : "bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] text-[#1E2923] dark:text-white rounded-tl-sm"
                }`}
              >
                <p>{msg.text}</p>
                {!isUser && (
                  <div className="mt-2 pt-2 border-t border-[#F0EBE0] dark:border-[#2A362E] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#5B6B61] dark:text-[#9CA3AF]">
                    <span>📚 {msg.source || "Agronomy Reference"} · {msg.confidence || "Guidance"}</span>
                    <button onClick={() => speakText(msg.text)} className="font-bold text-[#1E3D26] dark:text-[#E9B94E]">
                      🔊 Listen
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-sm border-t border-[#E5E0D4] dark:border-[#2A362E]">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder={lang === "te" ? "మీ ప్రశ్న టైప్ చేయండి..." : "Ask about crops, soil, pests, or selling..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              className="flex-1 bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-full px-4 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
            />
            <button
              onClick={startVoice}
              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                listening ? "bg-red-600 text-white animate-pulse" : "bg-[#F2F5F0] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E]"
              }`}
              aria-label="Voice input"
            >
              🎤
            </button>
            <button
              onClick={() => send(input)}
              disabled={!input.trim()}
              className="px-4 h-10 bg-[#1E3D26] text-white rounded-full text-xs font-bold disabled:opacity-40"
            >
              Send
            </button>
          </div>
          <p className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF] text-center mt-1.5">
            Guidance only — verify pesticide dosages with official labels or Kisan Call Centre (1800-180-1551).
          </p>
        </div>
      </div>
    </div>
  );
}
