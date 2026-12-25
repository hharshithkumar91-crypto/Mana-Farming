// Multilingual translations for English (en), Telugu (te), and Hindi (hi).

const translations = {
  en: {
    appName: "Mana Farming",
    tagline: "Discover · Learn · Grow",
    home: "Home",
    explore: "Explore",
    scanner: "Scanner",
    scan: "Scan",
    academy: "Academy",
    marketplace: "Marketplace",
    market: "Market",
    workspace: "My Workspace",
    profile: "Profile",
    account: "Account",
    heroTitle: "Discover a Smarter World of Farming.",
    heroDesc: "Identify plants, explore verified crop science, manage your farm records, and trade directly.",
    openScanner: "Open Mana Plant Scanner",
    exploreIndia: "Explore AgriVerse & India",
    searchPlaceholder: "Search crops, plants, farming methods, marketplace...",
    about: "About",
    privacy: "Privacy",
    terms: "Terms",
    helpSupport: "Help & Report Issue",
    offlineNotice: "You are offline. Saved guides, farm notes, and local scans remain accessible.",
  },
  te: {
    appName: "మన ఫార్మింగ్",
    tagline: "అన్వేషించండి · నేర్చుకోండి · ఎదగండి",
    home: "హోమ్",
    explore: "అన్వేషణ",
    scanner: "స్కానర్",
    scan: "స్కాన్",
    academy: "అకాడమీ",
    marketplace: "మార్కెట్‌ప్లేస్",
    market: "మార్కెట్",
    workspace: "నా వర్క్‌స్పేస్",
    profile: "ప్రొఫైల్",
    account: "ఖాతా",
    heroTitle: "తెలివైన వ్యవసాయ ప్రపంచాన్ని అన్వేషించండి.",
    heroDesc: "మొక్కలను గుర్తించండి, శాస్త్రీయ పంట సమాచారం తెలుసుకోండి, మీ పొలం రికార్డులను నిర్వహించండి.",
    openScanner: "మన ప్లాంట్ స్కానర్ తెరవండి",
    exploreIndia: "అగ్రివర్స్ & ఇండియా అట్లాస్",
    searchPlaceholder: "పంటలు, మొక్కలు, విత్తనాలు, పరిశోధన వెతకండి...",
    about: "గురించి",
    privacy: "గోప్యత",
    terms: "నియమాలు",
    helpSupport: "సహాయం & సమస్య నివేదిక",
    offlineNotice: "మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. సేవ్ చేసిన పంట మార్గదర్శకాలు మరియు నోట్స్ అందుబాటులో ఉంటాయి.",
  },
  hi: {
    appName: "मना फार्मिंग",
    tagline: "खोजें · सीखें · बढ़ें",
    home: "होम",
    explore: "एक्सप्लोर",
    scanner: "स्कैनर",
    scan: "स्कैन",
    academy: "अकादमी",
    marketplace: "बाज़ार",
    market: "बाज़ार",
    workspace: "मेरा कार्यक्षेत्र",
    profile: "प्रोफ़ाइल",
    account: "खाता",
    heroTitle: "खेती की स्मार्ट दुनिया को जानें।",
    heroDesc: "पौधों की पहचान करें, सत्यापित फसल विज्ञान पढ़ें, खेत के रिकॉर्ड रखें और सीधे व्यापार करें।",
    openScanner: "मना प्लांट स्कैनर खोलें",
    exploreIndia: "एग्रीवर्स और भारत मानचित्र",
    searchPlaceholder: "फसल, पौधे, बीज और शोध खोजें...",
    about: "परिचय",
    privacy: "गोपनीयता",
    terms: "शर्तें",
    helpSupport: "सहायता व रिपोर्ट",
    offlineNotice: "आप ऑफ़लाइन हैं। सहेजी गई फसल गाइड और नोट्स अभी भी उपलब्ध हैं।",
  },
};

let currentLang = typeof localStorage !== "undefined" ? localStorage.getItem("mf_lang") || "en" : "en";

export function getLang() {
  return ["en", "te", "hi"].includes(currentLang) ? currentLang : "en";
}

export function setLang(lang) {
  currentLang = ["en", "te", "hi"].includes(lang) ? lang : "en";
  if (typeof localStorage !== "undefined") {
    localStorage.setItem("mf_lang", currentLang);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("langchange"));
  }
}

export function t(key, explicitLang) {
  const lang = ["en", "te", "hi"].includes(explicitLang) ? explicitLang : getLang();
  return translations[lang]?.[key] || translations.en[key] || key;
}
