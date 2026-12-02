import React, { useState, useEffect, useRef } from "react";

const QUICK_PROMPTS = [
  { label: "Paddy care tips", q: "What are the best paddy cultivation tips for AP?" },
  { label: "Cotton pest control", q: "How to control pests in cotton crop?" },
  { label: "Water saving tips", q: "How can I save water in my farm?" },
  { label: "Soil health", q: "How to improve soil health naturally?" },
  { label: "Subsidy schemes", q: "What government subsidies are available for farmers?" },
  { label: "Organic farming", q: "How to start organic farming?" },
];

const RESPONSES = {
  "paddy": "For paddy cultivation in AP: (1) Transplant at 21 days seedling age. (2) Maintain 2–3 cm water during vegetative stage. (3) Apply zinc sulphate (25 kg/ha) before transplanting. (4) Use BPT 5204 or MTU 1010 varieties for high yield. (5) Drain field 10 days before harvest. Contact your KVK at 155261 for free expert advice.",
  "cotton": "For cotton pest control: (1) Install pheromone traps for bollworm monitoring. (2) Spray Neem oil (5ml/litre) at 45, 60, 75 days. (3) For heavy infestation: Spinosad 45 SC (0.3ml/litre). (4) Avoid spraying in flowering stage. (5) Use Bt cotton varieties like Bollgard II. Always follow label instructions.",
  "water": "Water-saving farming tips: (1) Drip irrigation saves 40–50% water vs flood irrigation. (2) Mulch with paddy straw to reduce evaporation. (3) Water crops in early morning or evening. (4) Laser land levelling improves water use efficiency. (5) Check NABARD subsidy for drip installation — up to 50% subsidy available.",
  "soil": "To improve soil health naturally: (1) Add 2–3 tonnes farmyard manure (FYM) per acre before sowing. (2) Use green manuring — grow dhaincha and plough it in. (3) Apply Trichoderma viride (2.5 kg/ha) to control soil diseases. (4) Avoid burning crop residue — incorporate it. (5) Get soil tested at your nearest soil testing lab (free in many states).",
  "subsidy": "Major farmer subsidies: (1) PM-KISAN: ₹6,000/year direct benefit. (2) PMFBY: Crop insurance at 1.5–2% premium. (3) KCC: Loan up to ₹3 lakh at 4% interest. (4) Drip irrigation: 50–90% subsidy under PMKSY. (5) Soil testing: Free or subsidised. Call 1800-180-1551 (Kisan Call Centre) for details.",
  "organic": "Starting organic farming: (1) Register under PKVY scheme for ₹50,000/ha support over 3 years. (2) Stop chemical inputs 2–3 years before certification. (3) Prepare vermicompost on-farm. (4) Use Panchagavya and jeevamrut for plant nutrition. (5) Get PGS-India certification for direct market access. Visit pgsindia.net for more.",
  "default": "I'm your Mana AI farming assistant! I can help with crop advice, pest management, irrigation tips, government schemes, and market information for AP and Telangana farmers. Ask me anything about farming — in English or Telugu!",
};

function getResponse(text) {
  const t = text.toLowerCase();
  if (t.includes("paddy") || t.includes("rice")) return RESPONSES.paddy;
  if (t.includes("cotton") || t.includes("pest") || t.includes("bollworm")) return RESPONSES.cotton;
  if (t.includes("water") || t.includes("irrigation") || t.includes("drip")) return RESPONSES.water;
  if (t.includes("soil") || t.includes("manure") || t.includes("organic matter")) return RESPONSES.soil;
  if (t.includes("subsidy") || t.includes("scheme") || t.includes("pm-kisan") || t.includes("government")) return RESPONSES.subsidy;
  if (t.includes("organic") || t.includes("natural") || t.includes("pkvy")) return RESPONSES.organic;
  return RESPONSES.default;
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-7 h-7 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl flex items-center justify-center text-sm flex-shrink-0 mt-0.5">🌿</div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm font-['Manrope'] leading-relaxed ${
          isUser
            ? "bg-[#15803D] text-white rounded-tr-sm"
            : "bg-white border border-[#E6DFD1] text-[#1C241B] rounded-tl-sm"
        }`}
      >
        {msg.text}
      </div>
    </div>
  );
}

export default function ManaAI() {
  const [messages, setMessages] = useState([
    { id: 0, role: "ai", text: "నమస్కారం! 🌿 I am Mana AI, your farming assistant. Ask me anything about crops, pests, irrigation, schemes or market prices!" },
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [lang, setLangState] = useState("te");
  const bottomRef = useRef();
  const recRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = (text) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: "user", text: text.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setTimeout(() => {
      const reply = { id: Date.now() + 1, role: "ai", text: getResponse(text) };
      setMessages((m) => [...m, reply]);
    }, 800);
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
    recRef.current = rec;
    rec.start();
  };

  return (
    <div className="flex flex-col h-screen bg-[#FAF6EE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E6DFD1] flex-shrink-0">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl flex items-center justify-center text-xl">🌿</div>
              <div>
                <h1 className="text-sm font-bold text-[#1C241B] font-['Manrope']">Mana AI</h1>
                <p className="text-xs text-[#5C665A] font-['Manrope']">Farming assistant · Guidance only</p>
              </div>
            </div>
            <div className="flex gap-1 bg-[#F3EDE0] p-1 rounded-xl">
              {["te", "en"].map((l) => (
                <button key={l} onClick={() => setLangState(l)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold font-['Manrope'] transition-all ${lang === l ? "bg-white text-[#15803D] shadow-sm" : "text-[#5C665A]"}`}>
                  {l === "te" ? "తెలుగు" : "EN"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="flex-shrink-0 bg-white border-b border-[#F3EDE0]">
        <div className="max-w-md mx-auto px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
          {QUICK_PROMPTS.map((p) => (
            <button key={p.label} onClick={() => send(p.q)}
              className="flex-shrink-0 bg-[#F9F5EE] border border-[#E6DFD1] text-[#5C665A] text-[10px] font-semibold font-['Manrope'] px-3 py-1.5 rounded-xl whitespace-nowrap hover:border-[#15803D]/40 transition-colors">
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto max-w-md mx-auto w-full px-4 py-4 space-y-3 pb-32">
        {messages.map((msg) => <Message key={msg.id} msg={msg} />)}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="fixed bottom-16 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-[#E6DFD1]">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder={lang === "te" ? "మీ ప్రశ్న టైప్ చేయండి..." : "Ask anything about farming..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(input)}
                className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-4 py-2.5 pr-10 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#15803D]/30"
              />
            </div>
            <button onClick={startVoice}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0 ${listening ? "bg-[#DC2626] animate-pulse" : "bg-[#F9F5EE] border border-[#E6DFD1]"}`}
              aria-label="Voice input">
              <svg className={`w-4 h-4 ${listening ? "text-white" : "text-[#5C665A]"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
            <button onClick={() => send(input)}
              disabled={!input.trim()}
              className="w-10 h-10 bg-[#15803D] rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-40 active:scale-95 transition-transform">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          <p className="text-[10px] text-[#9CA3AF] font-['Manrope'] text-center mt-1.5">
            ⚠️ Guidance only · Not certified agricultural advice
          </p>
        </div>
      </div>
    </div>
  );
}
