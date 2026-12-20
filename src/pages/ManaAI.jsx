import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getSavedLocation } from "../data/locations.js";

const QUICK_PROMPTS = [
  { label: "Paddy care tips", q: "What are the best paddy cultivation tips for my district?" },
  { label: "Cotton pest control", q: "How to control bollworm and pests in cotton crop?" },
  { label: "Water saving tips", q: "How can I save water with drip irrigation?" },
  { label: "Soil health", q: "How to improve soil health using Soil Health Card?" },
  { label: "Subsidy schemes", q: "What government subsidies are available for farmers?" },
  { label: "Telugu advice", q: "వరి సాగులో ఎరువుల యాజమాన్యం ఎలా చేయాలి?" },
];

function getContextualResponse(text, loc, lang) {
  const t = text.toLowerCase();
  const place = `${loc.district}, ${loc.state}`;
  if (t.includes("వరి") || t.includes("paddy") || t.includes("rice")) {
    return {
      text: lang === "te"
        ? `${place} ప్రాంతంలో వరి సాగు: (1) 21–25 రోజుల నారును నాటండి. (2) భూసార పరీక్ష (Soil Health Card) ఆధారంగా నత్రజనిని 3 దఫాలుగా వేయండి. (3) కోతకు 10 రోజుల ముందు నీరు తీసివేయండి.`
        : `Paddy guidance for ${place}: (1) Transplant 21–25 day seedlings at 20×15 cm spacing. (2) Split nitrogen across basal, active tillering & panicle initiation guided by your Soil Health Card. (3) Drain field 10–12 days before harvest.`,
      source: "ICAR-IIRR / ANGRAU & PJTSAU Package of Practices",
      confidence: "Reference Guide",
    };
  }
  if (t.includes("cotton") || t.includes("pest") || t.includes("bollworm")) {
    return {
      text: `Cotton IPM for ${place}: Install pheromone traps at 45 days after sowing to monitor Pink Bollworm. Use neem oil (1500 ppm) early and spray chemical control only when Economic Threshold Level (ETL) is crossed as verified on the official label or by your local KVK.`,
      source: "ICAR-CICR Pink Bollworm IPM Advisory",
      confidence: "Reference Guide",
    };
  }
  if (t.includes("water") || t.includes("irrigation") || t.includes("drip")) {
    return {
      text: `Irrigation tips for ${place} (${loc.irrigation || "field"}): Use drip irrigation for chilli, cotton, and horticultural crops to reduce water loss by 40–50%. Check current wind & rain alerts in Mana Weather before foliar sprays or fertigation.`,
      source: "PMKSY / ICAR Water Management Guide",
      confidence: "Location & Irrigation Context",
    };
  }
  if (t.includes("soil") || t.includes("manure") || t.includes("card")) {
    return {
      text: `Soil Health for ${place} (${loc.soil || "local soil"}): Apply 2–3 tonnes well-decomposed FYM/compost per acre before sowing and match NPK + micronutrients (Zinc/Boron) strictly to your Soil Health Card report.`,
      source: "Soil Health Card & ICAR Nutrient Guide",
      confidence: "Location Context",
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
    text: `I can help with crop research, weather advisories, pest IPM, mandi trends, and government schemes for ${place}. For urgent plant disease diagnosis or exact chemical dosages, please upload a photo in Plant Doctor or call Kisan Call Centre (1800-180-1551).`,
    source: "Mana AI Guidance (Always verify dosages with KVK)",
    confidence: "General Guidance",
  };
}

export default function ManaAI() {
  const navigate = useNavigate();
  const activeLoc = getSavedLocation();
  const [lang, setLangState] = useState("te");
  const [messages, setMessages] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mf_ai_history"));
      if (saved && saved.length > 0) return saved;
    } catch (err) {
      console.warn("Unable to read saved chat history:", err?.message);
    }
    return [
      {
        id: 0,
        role: "ai",
        text: `నమస్కారం! I am Mana AI (${activeLoc.district}, ${activeLoc.state}). Ask me about crops, weather impact, IPM pest control, mandi prices, or schemes in Telugu or English.`,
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
          body: JSON.stringify({ message: clean, lang, location: activeLoc }),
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
      const res = getContextualResponse(clean, activeLoc, lang);
      setMessages((m) => [...m, { id: Date.now() + 1, role: "ai", ...res }]);
    }, 450);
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
    if (!SR) { alert("Voice input not supported on this browser"); return; }
    const rec = new SR();
    rec.lang = lang === "te" ? "te-IN" : "en-IN";
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => { const t = e.results[0][0].transcript; setInput(t); send(t); };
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
    <div className="flex flex-col h-screen bg-[#F6FAF6] dark:bg-[#181818]">
      {/* Header */}
      <header className="bg-white dark:bg-[#212422] border-b border-[#DCE6DE] dark:border-[#2F3531] flex-shrink-0">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button onClick={() => navigate("/")} className="text-xs font-bold text-[#15803D] dark:text-[#E9B94E] bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] px-2.5 py-1.5 rounded-lg">
              ← Home
            </button>
            <div>
              <h1 className="text-sm font-extrabold font-heading">Mana AI Assistant</h1>
              <p className="text-[10px] text-[#636B66] dark:text-[#9CA3AF]">
                Context: <strong>{activeLoc.district}, {activeLoc.state}</strong> · Speak & Listen
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={clearHistory} className="text-[10px] font-bold text-[#636B66] hover:text-red-600 px-2 py-1">
              Clear
            </button>
            <div className="flex gap-1 bg-[#ECF5EE] dark:bg-[#181818] p-1 rounded-xl">
              {["te", "en"].map((l) => (
                <button key={l} onClick={() => setLangState(l)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold font-heading transition-all ${lang === l ? "bg-[#15803D] text-white" : "text-[#636B66]"}`}>
                  {l === "te" ? "తెలుగు" : "EN"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 6 Useful Actions Hub */}
        <div className="max-w-3xl mx-auto px-4 pb-2.5 flex gap-2 overflow-x-auto no-scrollbar">
          {[
            { label: "🔬 Scan Crop", action: () => navigate("/scan") },
            { label: "🌦️ Weather Advice", action: () => navigate("/weather") },
            { label: "📚 Crop Selection", action: () => navigate("/research") },
            { label: "🐛 Pest Assistance", action: () => send("How to control pests with IPM in my district?") },
            { label: "📊 Market Advice", action: () => navigate("/mandi") },
            { label: "🎤 Speak Telugu", action: startVoice },
          ].map((a) => (
            <button
              key={a.label}
              onClick={a.action}
              className="flex-shrink-0 bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] text-[11px] font-bold font-heading px-3 py-1.5 rounded-xl hover:border-[#15803D]"
            >
              {a.label}
            </button>
          ))}
        </div>
      </header>

      {/* Quick Prompts */}
      <div className="flex-shrink-0 bg-white/80 dark:bg-[#212422]/80 border-b border-[#DCE6DE] dark:border-[#2F3531]">
        <div className="max-w-3xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
          {QUICK_PROMPTS.map((p) => (
            <button key={p.label} onClick={() => send(p.q)}
              className="flex-shrink-0 bg-white dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] text-[#334139] dark:text-[#D1D5DB] text-[10px] font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap">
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
                    ? "bg-[#15803D] text-white rounded-tr-sm"
                    : "bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] text-[#1E2923] dark:text-white rounded-tl-sm"
                }`}
              >
                <p>{msg.text}</p>
                {!isUser && (
                  <div className="mt-2 pt-2 border-t border-[#DCE6DE] dark:border-[#2F3531] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#636B66] dark:text-[#9CA3AF]">
                    <span>📚 {msg.source || "Agronomy Reference"} · {msg.confidence || "Guidance"}</span>
                    <button onClick={() => speakText(msg.text)} className="font-bold text-[#15803D] dark:text-[#E9B94E]">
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
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 bg-white/95 dark:bg-[#212422]/95 backdrop-blur-sm border-t border-[#DCE6DE] dark:border-[#2F3531]">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder={lang === "te" ? "మీ ప్రశ్న టైప్ చేయండి..." : "Ask anything about crops, weather, pests..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              className="flex-1 bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#15803D]"
            />
            <button onClick={startVoice}
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${listening ? "bg-red-600 text-white animate-pulse" : "bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531]"}`}
              aria-label="Voice input">
              🎤
            </button>
            <button onClick={() => send(input)} disabled={!input.trim()}
              className="px-4 h-10 bg-[#15803D] text-white rounded-xl text-xs font-bold font-heading disabled:opacity-40">
              Send
            </button>
          </div>
          <p className="text-[10px] text-[#636B66] dark:text-[#9CA3AF] text-center mt-1.5">
            Guidance only — verify pesticide dosages with official labels or Kisan Call Centre (1800-180-1551).
          </p>
        </div>
      </div>
    </div>
  );
}
