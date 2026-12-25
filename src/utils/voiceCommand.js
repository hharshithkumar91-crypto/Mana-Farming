const VOICE_ROUTES = [
  { path: "/scan", keywords: ["scan", "scanner", "camera", "lens", "leaf", "స్కాన్", "ఆకు", "स्कैन"] },
  { path: "/research", keywords: ["crop library", "crop universe", "crops", "research", "పంటలు", "పరిశోధన", "फसल", "शोध"] },
  { path: "/agriverse", keywords: ["agriverse", "india", "atlas", "explorer", "anatomy", "plant science", "simulator", "అగ్రివర్స్", "भारत"] },
  { path: "/farm", keywords: ["my farm", "farms", "water", "irrigation", "iot", "sensor", "పొలం", "నీరు", "खेत", "सिंचाई"] },
  { path: "/academy", keywords: ["academy", "learn", "lessons", "course", "పాఠాలు", "అకాడమీ", "अकादमी", "सीख"] },
  { path: "/market", keywords: ["market", "marketplace", "buy", "products", "మార్కెట్", "కొనుగోలు", "बाज़ार"] },
  { path: "/ai", keywords: ["mana ai", "assistant", "voice", "ask ai", "సలహా", "सलाह"] },
  { path: "/workspace", keywords: ["workspace", "dashboard", "journal", "వర్క్‌స్పేస్", "कार्यक्षेत्र"] },
  { path: "/journey", keywords: ["journey", "passport", "trace", "demand", "పాస్‌పోర్ట్"] },
  { path: "/weather", keywords: ["weather", "rain", "wind", "వాతావరణం", "मौसम"] },
  { path: "/profit", keywords: ["profit", "compare", "లాభం", "लाभ"] },
];

/**
 * Resolves a spoken English, Telugu, or Hindi transcript into either a direct
 * navigation route command or a universal search query.
 */
export function resolveVoiceCommand(rawTranscript) {
  const clean = typeof rawTranscript === "string" ? rawTranscript.trim() : "";
  if (!clean) return { type: "empty", query: "" };

  const normalized = clean.toLowerCase();
  const isNavIntent =
    normalized.startsWith("open ") ||
    normalized.startsWith("go to ") ||
    normalized.startsWith("show ") ||
    VOICE_ROUTES.some((entry) => entry.keywords.some((kw) => normalized === kw));

  if (isNavIntent) {
    for (const entry of VOICE_ROUTES) {
      if (entry.keywords.some((kw) => normalized.includes(kw))) {
        return { type: "navigate", path: entry.path, transcript: clean };
      }
    }
  }

  return { type: "search", query: clean };
}
