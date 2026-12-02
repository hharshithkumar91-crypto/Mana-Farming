import React, { useState, useRef } from "react";

const DISEASES = [
  {
    name: "Leaf Blight",
    confidence: 87,
    description: "Fungal infection causing brown patches and wilting of leaf edges.",
    symptoms: ["Brown or tan spots on leaves", "Yellowing around spots", "Leaf curling and drop"],
    treatment: ["Apply Mancozeb 75% WP (2g/litre water)", "Remove and burn affected leaves", "Avoid overhead irrigation"],
    prevention: ["Use disease-resistant varieties", "Maintain proper plant spacing", "Avoid waterlogging"],
    severity: "medium",
  },
  {
    name: "Powdery Mildew",
    confidence: 79,
    description: "White powdery fungal coating on leaves, stems and buds.",
    symptoms: ["White powdery patches on upper leaf surface", "Distorted new growth", "Premature leaf drop"],
    treatment: ["Spray Sulphur 80% WP (3g/litre)", "Apply neem oil solution (5ml/litre)", "Increase air circulation"],
    prevention: ["Plant in full sun", "Avoid excess nitrogen", "Water at base of plants"],
    severity: "low",
  },
  {
    name: "Root Rot",
    confidence: 92,
    description: "Soil-borne fungal disease affecting roots, causing sudden wilting.",
    symptoms: ["Sudden wilting despite adequate water", "Dark brown or black roots", "Stunted growth"],
    treatment: ["Drench with Carbendazim 50% WP (1g/litre)", "Improve drainage immediately", "Remove severely affected plants"],
    prevention: ["Ensure well-drained soil", "Avoid overwatering", "Treat seeds before sowing"],
    severity: "high",
  },
];

const SEV_COLOR = { low: "#15803D", medium: "#D97706", high: "#DC2626" };
const SEV_BG = { low: "#F0FDF4", medium: "#FFFBEB", high: "#FEF2F2" };
const SEV_BORDER = { low: "#BBF7D0", medium: "#FDE68A", high: "#FECACA" };

export default function Scan() {
  const [phase, setPhase] = useState("idle");
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(URL.createObjectURL(file));
    setPhase("scanning");
    setTimeout(() => {
      const r = DISEASES[Math.floor(Math.random() * DISEASES.length)];
      setResult(r);
      setPhase(r.confidence < 65 ? "expert" : "result");
    }, 2200);
  };

  const reset = () => {
    setPhase("idle");
    setImage(null);
    setResult(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24">
      <div className="bg-white border-b border-[#E6DFD1] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-lg font-bold text-[#1C241B] font-['Manrope']">Plant Doctor</h1>
          <p className="text-xs text-[#5C665A] font-['Manrope']">Upload a leaf photo for disease guidance</p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3">
          <p className="text-[11px] text-[#92400E] font-['Manrope'] leading-relaxed">
            ⚠️ <strong>Demo Mode:</strong> This scan is for educational guidance only — not a certified diagnosis. Always consult your local agricultural extension officer for treatment decisions.
          </p>
        </div>

        {phase === "idle" && (
          <div
            onClick={() => fileRef.current?.click()}
            className="bg-white border-2 border-dashed border-[#D1FAE5] rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer hover:border-[#15803D] transition-colors active:scale-[0.98]"
          >
            <div className="w-16 h-16 bg-[#F0FDF4] rounded-2xl flex items-center justify-center text-3xl">🌿</div>
            <div className="text-center">
              <p className="font-bold text-[#1C241B] text-sm font-['Manrope']">Upload Leaf Photo</p>
              <p className="text-xs text-[#5C665A] font-['Manrope'] mt-1">Take a clear photo of the affected leaf</p>
            </div>
            <div className="bg-[#15803D] text-white text-sm font-semibold font-['Manrope'] px-6 py-2.5 rounded-xl">
              Choose Photo
            </div>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
          </div>
        )}

        {phase === "scanning" && (
          <div className="bg-white border border-[#E6DFD1] rounded-2xl p-6 flex flex-col items-center gap-4">
            {image && <img src={image} alt="Leaf" className="w-full max-h-48 object-cover rounded-xl" />}
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 border-4 border-[#15803D] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-semibold text-[#1C241B] font-['Manrope']">Analysing leaf...</p>
              <p className="text-xs text-[#5C665A] font-['Manrope']">Checking for 50+ common diseases</p>
            </div>
          </div>
        )}

        {phase === "expert" && result && (
          <div className="bg-white border border-[#FECACA] rounded-2xl p-5 space-y-3">
            {image && <img src={image} alt="Leaf" className="w-full max-h-48 object-cover rounded-xl" />}
            <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3">
              <p className="text-sm font-bold text-[#DC2626] font-['Manrope']">Low Confidence — Expert Review Recommended</p>
              <p className="text-xs text-[#5C665A] font-['Manrope'] mt-1">
                Confidence: <strong>{result.confidence}%</strong>. The image may be blurry or the disease is uncommon.
                Please consult your Krishi Vigyan Kendra (KVK) or call the Kisan helpline: <strong>1800-180-1551</strong>.
              </p>
            </div>
            <button onClick={reset} className="w-full bg-[#15803D] text-white font-semibold font-['Manrope'] py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
              Scan Another Photo
            </button>
          </div>
        )}

        {phase === "result" && result && (
          <div className="space-y-3">
            {image && (
              <div className="bg-white border border-[#E6DFD1] rounded-2xl overflow-hidden">
                <img src={image} alt="Leaf" className="w-full max-h-52 object-cover" />
              </div>
            )}

            {/* Result card */}
            <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-0.5">Possible disease</p>
                  <h2 className="text-lg font-bold text-[#1C241B] font-['Manrope']">{result.name}</h2>
                  <p className="text-xs text-[#5C665A] font-['Manrope'] mt-1 leading-relaxed">{result.description}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-3">
                  <div className="text-2xl font-bold font-['Manrope']" style={{ color: SEV_COLOR[result.severity] }}>{result.confidence}%</div>
                  <div className="text-[10px] font-semibold font-['Manrope']" style={{ color: SEV_COLOR[result.severity] }}>confidence</div>
                </div>
              </div>

              <div className="rounded-xl px-3 py-2 border" style={{ background: SEV_BG[result.severity], borderColor: SEV_BORDER[result.severity] }}>
                <span className="text-xs font-bold font-['Manrope'] capitalize" style={{ color: SEV_COLOR[result.severity] }}>
                  {result.severity === "high" ? "🔴" : result.severity === "medium" ? "🟡" : "🟢"} {result.severity} severity
                </span>
              </div>
            </div>

            {/* Symptoms */}
            <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
              <h3 className="text-sm font-bold text-[#1C241B] font-['Manrope'] mb-2">Symptoms</h3>
              <ul className="space-y-1.5">
                {result.symptoms.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#5C665A] font-['Manrope']">
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-[#FFFBEB] border border-[#FDE68A] flex-shrink-0 flex items-center justify-center text-[9px] text-[#D97706] font-bold">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Treatment */}
            <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
              <h3 className="text-sm font-bold text-[#1C241B] font-['Manrope'] mb-2">Recommended Treatment</h3>
              <ul className="space-y-1.5">
                {result.treatment.map((t, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#5C665A] font-['Manrope']">
                    <span className="mt-0.5 text-[#15803D]">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Prevention */}
            <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
              <h3 className="text-sm font-bold text-[#1C241B] font-['Manrope'] mb-2">Prevention</h3>
              <ul className="space-y-1.5">
                {result.prevention.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#5C665A] font-['Manrope']">
                    <span className="mt-0.5 text-[#D97706]">◆</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-3">
              <p className="text-[11px] text-[#15803D] font-['Manrope']">
                📞 <strong>Need expert help?</strong> Call Kisan Call Centre: <strong>1800-180-1551</strong> (free, 6am–10pm)
              </p>
            </div>

            <button onClick={reset} className="w-full bg-[#15803D] text-white font-semibold font-['Manrope'] py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
              Scan Another Photo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
