import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const ACADEMY_HERO_IMG = "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1200&h=280&fit=crop&q=80";

const PROGRESS_KEY = "mf_academy_progress";

const LESSONS = [
  {
    id: "soil",
    step: "01",
    titleEn: "Land & Soil Preparation",
    titleTe: "నేల మరియు భూమి సిద్ధత",
    titleHi: "भूमि और मिट्टी की तैयारी",
    duration: "4 min",
    summaryEn: "Start every season with a Soil Health Card test so you apply only the nutrients your field actually lacks.",
    summaryTe: "ప్రతి సీజన్ ప్రారంభానికి ముందు భూసార పరీక్ష (Soil Health Card) చేయించి అవసరమైన పోషకాలనే వేయండి.",
    summaryHi: "हर सीजन की बुवाई से पहले मृदा स्वास्थ्य कार्ड जांच कराएं और खेत को जरूरी पोषक तत्व ही दें।",
    points: [
      "Collect 8–10 zig-zag soil samples at 15 cm depth across the plot before sowing.",
      "Mix 2–3 tonnes of well-decomposed FYM or compost per acre to boost moisture retention.",
      "Check field drainage slopes so heavy rain does not stagnate around young roots.",
    ],
    quiz: {
      question: "Why take a Soil Health Card test before buying fertilizers?",
      options: [
        "To match fertilizer doses to actual soil deficiencies and cut wasted cost",
        "To skip checking irrigation water availability",
        "To guarantee market prices before sowing",
      ],
      answer: 0,
    },
  },
  {
    id: "seeds",
    step: "02",
    titleEn: "Quality Seeds & Spacing",
    titleTe: "నాణ్యమైన విత్తనాలు & దూరం",
    titleHi: "उन्नत बीज और उचित दूरी",
    duration: "4 min",
    summaryEn: "Certified seeds and proper spacing help sunlight and airflow reach every plant, lowering fungal disease risk.",
    summaryTe: "ధృవీకరించిన విత్తనాలు మరియు సరైన దూరం వలన సూర్యరశ్మి, గాలి తగిలి తెగుళ్లు తగ్గుతాయి.",
    summaryHi: "प्रमाणित बीज और सही पंक्ति दूरी से हर पौधे को धूप व हवा मिलती है और रोग कम होते हैं।",
    points: [
      "Buy certified seed packets with batch number, expiry date, and germination % printed.",
      "Treat seeds with Trichoderma or Rhizobium where recommended by ICAR/KVK.",
      "Avoid overcrowding — wider rows simplify weeding, irrigation, and inspection.",
    ],
    quiz: {
      question: "What does proper plant spacing help reduce?",
      options: [
        "Sunlight reaching the leaves",
        "Excess humidity buildup that fuels fungal leaf diseases",
        "Root access to nutrients",
      ],
      answer: 1,
    },
  },
  {
    id: "water",
    step: "03",
    titleEn: "Smart Irrigation & Nutrients",
    titleTe: "సూక్ష్మ నీటిపారుదల & పోషకాలు",
    titleHi: "स्मार्ट सिंचाई और पोषण",
    duration: "5 min",
    summaryEn: "Deliver water and split fertilizer doses when roots absorb them best — especially early morning or evening.",
    summaryTe: "మొక్క వేర్లు సులభంగా గ్రహించేలా నీరు మరియు ఎరువులను విడతల వారీగా ఉదయం లేదా సాయంత్రం అందించండి.",
    summaryHi: "सुबह या शाम को सिंचाई करें और जड़ों की जरूरत के अनुसार खाद को विभाजित खुराक में दें।",
    points: [
      "Check wind and rain forecasts before top-dressing nitrogen or foliar sprays.",
      "Drip irrigation saves substantial water in vegetables, chilli, and orchards.",
      "Split urea applications across key growth stages instead of dumping everything once.",
    ],
    quiz: {
      question: "When should you pause fertilizer top-dressing?",
      options: [
        "When heavy rain is expected and runoff would wash nutrients away",
        "On a calm, dry morning with moist soil",
        "After checking your Soil Health Card",
      ],
      answer: 0,
    },
  },
  {
    id: "ipm",
    step: "04",
    titleEn: "Safe IPM Pest Management",
    titleTe: "సురక్షిత సమగ్ర సస్యరక్షణ (IPM)",
    titleHi: "सुरक्षित एकीकृत कीट प्रबंधन (IPM)",
    duration: "5 min",
    summaryEn: "Identify pests first, use traps and neem options early, and spray chemicals only at Economic Threshold Level (ETL).",
    summaryTe: "ముందుగా పురుగును గుర్తించి లింగకర్షక బుట్టలు, వేపనూనె వాడండి; అవసరమైనప్పుడే KVK సూచనతో మందు పిచికారీ చేయండి.",
    summaryHi: "पहले कीट की पहचान करें, ट्रैप व नीम का उपयोग करें और केवल KVK सलाह व लेबल मात्रा से छिड़काव करें।",
    points: [
      "Install sticky or pheromone traps early to monitor pest numbers before damage rises.",
      "Protect beneficial insects (ladybugs, spiders) by avoiding unnecessary blanket sprays.",
      "Wear gloves/mask and follow the official product label dosage and waiting period.",
    ],
    quiz: {
      question: "What is the first step in Integrated Pest Management (IPM)?",
      options: [
        "Spray the strongest chemical every week",
        "Monitor and correctly identify the pest before choosing control",
        "Mix multiple pesticides without checking labels",
      ],
      answer: 1,
    },
  },
  {
    id: "harvest",
    step: "05",
    titleEn: "Harvest & Post-Harvest Care",
    titleTe: "పంట కోత & నిల్వ జాగ్రత్తలు",
    titleHi: "कटाई और भंडारण देखभाल",
    duration: "4 min",
    summaryEn: "Clean grading and dry storage protect quality and stop spoilage losses before produce reaches buyers.",
    summaryTe: "శుభ్రమైన గ్రేడింగ్ మరియు సరైన ఆరబెట్టడం వలన పంట నాణ్యత, ధర రెండూ పెరుగుతాయి.",
    summaryHi: "सही ग्रेडिंग और सूखा भंडारण उपज की गुणवत्ता बचाता है और नुकसान रोकता है।",
    points: [
      "Sort produce by size, colour, and damage before packing or listing.",
      "Dry grains and pulses thoroughly so moisture does not trigger fungus in storage.",
      "Use clean bags/crates and keep produce off damp floors on pallets.",
    ],
    quiz: {
      question: "Why sort and grade harvested produce before selling?",
      options: [
        "Buyers trust uniform quality and offer fairer rates",
        "It increases post-harvest spoilage",
        "It hides damaged lots inside good sacks",
      ],
      answer: 0,
    },
  },
  {
    id: "selling",
    step: "06",
    titleEn: "Direct Selling & Net Profit",
    titleTe: "నేరుగా అమ్మకం & నికర లాభం",
    titleHi: "सीधी बिक्री और शुद्ध लाभ",
    duration: "5 min",
    summaryEn: "Compare net return after transport, hamali, and commission — the highest quoted price is not always the best profit.",
    summaryTe: "రవాణా, హమాలీ, కమిషన్ తీసేసిన తర్వాత వచ్చే నికర లాభాన్ని పోల్చి సరైన మార్కెట్ ఎంచుకోండి.",
    summaryHi: "परिवहन, हमाली और कमीशन घटाकर शुद्ध लाभ की तुलना करें और सही खरीदार चुनें।",
    points: [
      "Calculate Net Return = (Qty x Price) - Transport - Loading - Commission.",
      "Compare nearby mandis with direct buyer offers before booking a vehicle.",
      "Record every seed, labour, and input expense in your farm notes to learn each season.",
    ],
    quiz: {
      question: "Which offer gives a farmer the best deal?",
      options: [
        "The one with the highest net return after transport and commission",
        "Always the farthest mandi regardless of lorry cost",
        "Whichever buyer refuses written quantity details",
      ],
      answer: 0,
    },
  },
];

function loadProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function Academy() {
  const navigate = useNavigate();
  const [lang, setLang] = useState(() => localStorage.getItem("mf_lang") || "en");
  const [activeId, setActiveId] = useState(LESSONS[0].id);
  const [progress, setProgress] = useState(loadProgress);
  const [feedback, setFeedback] = useState("");

  const activeLesson = LESSONS.find((l) => l.id === activeId) || LESSONS[0];
  const completedCount = useMemo(
    () => LESSONS.filter((l) => Boolean(progress[l.id])).length,
    [progress]
  );
  const pct = Math.round((completedCount / LESSONS.length) * 100);

  const answerQuiz = (choiceIdx) => {
    if (choiceIdx === activeLesson.quiz.answer) {
      const next = { ...progress, [activeLesson.id]: new Date().toISOString() };
      setProgress(next);
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      setFeedback("Correct — lesson marked complete in your local Skill Passport.");
    } else {
      setFeedback("Not quite right. Review the points above and try again.");
    }
  };

  const resetProgress = () => {
    setProgress({});
    localStorage.removeItem(PROGRESS_KEY);
    setFeedback("Progress cleared on this device.");
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <header className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/")}
              className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] px-2.5 py-1.5 rounded-xl"
            >
              ← Home
            </button>
            <div>
              <h1 className="text-base font-display text-[#1E3D26] dark:text-white leading-tight">
                Mana Farming Academy
              </h1>
              <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">
                Step-by-step lessons · Soil preparation to direct selling
              </p>
            </div>
          </div>

          <div className="flex gap-1 bg-[#F2F5F0] dark:bg-[#141A16] p-1 rounded-xl">
            {[
              { id: "en", label: "EN" },
              { id: "te", label: "తెలుగు" },
              { id: "hi", label: "हिन्दी" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setLang(item.id);
                  localStorage.setItem("mf_lang", item.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  lang === item.id ? "bg-[#1E3D26] text-white" : "text-[#5B6B61]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        {/* Realistic Agricultural Education Banner + Skill Passport Summary */}
        <section className="relative rounded-3xl overflow-hidden shadow-card text-white">
          <img src={ACADEMY_HERO_IMG} alt="Agricultural training and crop field study" className="absolute inset-0 w-full h-full object-cover" />
          <div className="relative bg-[#1E3D26]/85 p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#E9B94E]">
                Mana Skill Passport · Local Learning Tracker
              </p>
              <h2 className="text-2xl font-display mt-1">
                {completedCount} of {LESSONS.length} lessons completed ({pct}%)
              </h2>
              <p className="text-xs text-[#E2ECE4] mt-1">
                Saved locally for beginner self-study progress. Not a formal government certificate.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-28 bg-white/20 h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-[#E9B94E] rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
              {completedCount > 0 && (
                <button onClick={resetProgress} className="text-[11px] font-semibold underline text-[#E2ECE4]">
                  Reset
                </button>
              )}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Lesson List */}
          <aside className="space-y-2">
            {LESSONS.map((lesson) => {
              const done = Boolean(progress[lesson.id]);
              const active = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  onClick={() => {
                    setActiveId(lesson.id);
                    setFeedback("");
                  }}
                  className={`w-full text-left rounded-2xl p-3.5 border transition-colors flex items-center gap-3 ${
                    active
                      ? "bg-white dark:bg-[#1C241F] border-[#1E3D26] dark:border-[#22C55E] shadow-card"
                      : "bg-white/70 dark:bg-[#1C241F]/70 border-[#E5E0D4] dark:border-[#2A362E]"
                  }`}
                >
                  <span className={`w-8 h-8 rounded-xl text-xs font-extrabold flex items-center justify-center flex-shrink-0 ${
                    done ? "bg-[#15803D] text-white" : "bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC]"
                  }`}>
                    {done ? "✓" : lesson.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1E2923] dark:text-white truncate">
                      {lang === "te" ? lesson.titleTe : lang === "hi" ? lesson.titleHi : lesson.titleEn}
                    </p>
                    <p className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF]">{lesson.duration} read</p>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Active Lesson Detail */}
          <article className="md:col-span-2 bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-5 md:p-6 shadow-card space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] dark:text-[#E9B94E]">
                  Lesson {activeLesson.step} · {activeLesson.duration}
                </p>
                <h2 className="text-2xl font-display text-[#1E3D26] dark:text-white mt-0.5">
                  {lang === "te" ? activeLesson.titleTe : lang === "hi" ? activeLesson.titleHi : activeLesson.titleEn}
                </h2>
                <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">
                  {lang === "en" ? activeLesson.titleTe : activeLesson.titleEn}
                </p>
              </div>
              {progress[activeLesson.id] && (
                <span className="text-[10px] font-bold bg-[#E9F5EC] text-[#15803D] px-2.5 py-1 rounded-full">
                  Completed
                </span>
              )}
            </div>

            <p className="text-sm text-[#334139] dark:text-[#E5E7EB] leading-relaxed">
              {lang === "te" ? activeLesson.summaryTe : lang === "hi" ? activeLesson.summaryHi : activeLesson.summaryEn}
            </p>

            <ul className="space-y-2.5 bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-2xl p-4">
              {activeLesson.points.map((pt, i) => (
                <li key={i} className="flex gap-2.5 text-xs text-[#334139] dark:text-[#D1D5DB] leading-relaxed">
                  <span className="text-[#15803D] dark:text-[#86EFAC] font-extrabold">{i + 1}.</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#EDE7DA] dark:border-[#2A362E] pt-4 space-y-2.5">
              <p className="text-xs font-extrabold text-[#1E3D26] dark:text-white">
                Quick check: {activeLesson.quiz.question}
              </p>
              <div className="space-y-2">
                {activeLesson.quiz.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => answerQuiz(idx)}
                    className="w-full text-left text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-[#DDD7C8] dark:border-[#2A362E] bg-[#FAF8F2] dark:bg-[#141A16] hover:border-[#1E3D26] dark:hover:border-[#22C55E] transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {feedback && (
                <p className={`text-xs font-bold pt-1 ${
                  feedback.startsWith("Correct") ? "text-[#15803D] dark:text-[#86EFAC]" : "text-[#B45309] dark:text-[#FCD34D]"
                }`}>
                  {feedback}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={() => navigate("/start")}
                className="bg-[#1E3D26] text-white text-xs font-bold px-4 py-2.5 rounded-xl"
              >
                Open Startup Wizard →
              </button>
              <button
                onClick={() => navigate("/profit")}
                className="bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] border border-[#DCE4D9] dark:border-[#2A362E] text-xs font-bold px-4 py-2.5 rounded-xl"
              >
                Try Profit Calculator
              </button>
            </div>
          </article>
        </div>

        {/* Agriculture Glossary (EN / TE / HI) */}
        <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-5 space-y-3 shadow-card">
          <div>
            <h2 className="text-lg font-display text-[#1E3D26] dark:text-white">
              Agriculture Glossary (English · తెలుగు · हिन्दी)
            </h2>
            <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">
              Plain-language explanations of essential farming terms
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {[
              {
                term: "Soil Health Card (SHC)",
                te: "భూసార ఆరోగ్య కార్డు",
                hi: "मृदा स्वास्थ्य कार्ड",
                meaning: "Lab report showing your soil's N-P-K, pH, and micronutrient levels so you buy only needed fertilizers.",
              },
              {
                term: "Integrated Pest Management (IPM)",
                te: "సమగ్ర సస్యరక్షణ",
                hi: "एकीकृत कीट प्रबंधन",
                meaning: "Combining pheromone traps, beneficial insects, and safe sprays only when pest counts cross ETL.",
              },
              {
                term: "Kharif & Rabi Seasons",
                te: "ఖరీఫ్ & రబీ సీజన్లు",
                hi: "खरीफ और रबी मौसम",
                meaning: "Kharif (Vanakalam) is sown with monsoon rains (Jun–Jul); Rabi (Yasangi) is sown in Oct–Dec.",
              },
              {
                term: "Drip Fertigation",
                te: "బిందు సేద్యం ద్వారా ఎరువులు",
                hi: "ड्रिप फर्टिगेशन",
                meaning: "Delivering water-soluble nutrients directly to plant roots through drip lines, cutting runoff waste.",
              },
              {
                term: "Alternate Wetting & Drying (AWD)",
                te: "తడి-పొడి నీటిపారుదల",
                hi: "वैकल्पिक गीला और सूखा सिंचाई",
                meaning: "Allowing paddy soil to drain briefly between irrigations to save water without hurting yield.",
              },
              {
                term: "Rhizobium Inoculation",
                te: "రైజోబియం విత్తన శుద్ధి",
                hi: "राइजोबियम बीज उपचार",
                meaning: "Coating pulse/groundnut seeds with beneficial bacteria that fix atmospheric nitrogen in root nodules.",
              },
            ].map((g) => (
              <div key={g.term} className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-2xl p-3.5 space-y-1">
                <p className="font-extrabold text-[#1E3D26] dark:text-[#E9B94E]">{g.term}</p>
                <p className="text-[11px] font-semibold text-[#15803D] dark:text-[#86EFAC]">
                  {g.te} · {g.hi}
                </p>
                <p className="text-[11px] text-[#5B6B61] dark:text-[#D1D5DB] leading-relaxed">{g.meaning}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
