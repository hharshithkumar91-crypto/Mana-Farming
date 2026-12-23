import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const SCHEMES = [
  {
    id: "pmkisan",
    emoji: "💰",
    name: "PM-KISAN",
    fullName: "Pradhan Mantri Kisan Samman Nidhi",
    benefit: "₹6,000/year (₹2,000 per instalment)",
    frequency: "3 instalments per year",
    who: "Small & marginal land-holding farmers",
    color: "#15803D",
    bg: "#F0FDF4",
    border: "#BBF7D0",
    eligibility: [
      "Must be a landholding farmer",
      "Land records must be in your name",
      "Aadhaar card is mandatory",
      "Active bank account linked to Aadhaar",
      "Not an income tax payer",
    ],
    howToApply: "Visit pmkisan.gov.in or your nearest Common Service Centre (CSC)",
    helpline: "155261 / 011-24300606",
    documents: ["Aadhaar Card", "Land records (7/12 or Patta)", "Bank passbook", "Mobile number"],
  },
  {
    id: "pmfby",
    emoji: "🛡️",
    name: "PMFBY",
    fullName: "Pradhan Mantri Fasal Bima Yojana",
    benefit: "Crop insurance against natural losses",
    frequency: "Per season (Kharif & Rabi)",
    who: "All farmers growing notified crops",
    color: "#D97706",
    bg: "#FFFBEB",
    border: "#FDE68A",
    eligibility: [
      "Must be cultivating a notified crop",
      "Must have a valid land record or tenancy agreement",
      "Must enrol before cut-off date",
      "Loanee farmers auto-enrolled through banks",
      "Non-loanee farmers can apply voluntarily",
    ],
    howToApply: "Apply at your nearest bank or on the PMFBY portal (pmfby.gov.in)",
    helpline: "1800-200-7710",
    documents: ["Aadhaar Card", "Sown certificate", "Bank account details", "Land record"],
  },
  {
    id: "kcc",
    emoji: "💳",
    name: "Kisan Credit Card",
    fullName: "Kisan Credit Card (KCC) Scheme",
    benefit: "Credit up to ₹3 lakh at 4% interest p.a.",
    frequency: "Annual — renewable",
    who: "All farmers, including tenant farmers & SHGs",
    color: "#1D4ED8",
    bg: "#EFF6FF",
    border: "#BFDBFE",
    eligibility: [
      "Must be engaged in agriculture / allied activities",
      "Should have a satisfactory credit history",
      "Tenant farmers eligible with valid lease agreement",
      "Joint Liability Group (JLG) members eligible",
    ],
    howToApply: "Apply at your nearest bank (SBI, cooperative bank, RRB etc.)",
    helpline: "Contact your nearest nationalised bank",
    documents: ["Aadhaar Card", "PAN Card", "Land records / lease deed", "2 passport photos", "Bank account"],
  },
  {
    id: "enam",
    emoji: "🏪",
    name: "eNAM",
    fullName: "National Agriculture Market",
    benefit: "Better price discovery by selling online",
    frequency: "Ongoing — per crop sale",
    who: "Any farmer wanting to sell at a registered mandi",
    color: "#7C3AED",
    bg: "#F5F3FF",
    border: "#DDD6FE",
    eligibility: [
      "Farmer must be registered on eNAM portal",
      "Produce must be from a notified commodity",
      "Must have Aadhaar and bank account",
      "Must be in a state with eNAM-registered mandis",
    ],
    howToApply: "Register at enam.gov.in or at your APMC mandi office",
    helpline: "1800-270-0224",
    documents: ["Aadhaar Card", "Bank account details", "Mobile number"],
  },
  {
    id: "pkvy",
    emoji: "🌱",
    name: "PKVY",
    fullName: "Paramparagat Krishi Vikas Yojana",
    benefit: "₹50,000/ha over 3 years for organic farming",
    frequency: "3-year programme",
    who: "Farmers transitioning to organic farming",
    color: "#15803D",
    bg: "#F0FDF4",
    border: "#BBF7D0",
    eligibility: [
      "Must form a cluster of 50 farmers (20 ha minimum)",
      "Must commit to chemical-free farming",
      "Must get third-party organic certification",
    ],
    howToApply: "Contact your District Agriculture Officer or visit pgsindia.net",
    helpline: "Contact district agriculture office",
    documents: ["Aadhaar Card", "Land records", "Group formation certificate"],
  },
];

export default function Schemes() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState("pmkisan");

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <div className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] px-2.5 py-1.5 rounded-xl">
            ← Home
          </button>
          <div>
            <h1 className="text-lg font-display text-[#1E3D26] dark:text-white leading-tight">Government Schemes</h1>
            <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">Official portals & eligibility checklists</p>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-3">
        {SCHEMES.map((s) => (
          <div key={s.id} className="bg-white border border-[#E6DFD1] rounded-2xl overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === s.id ? null : s.id)}
              className="w-full px-4 py-4 flex items-center gap-3 text-left"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                {s.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-bold text-[#1C241B] text-sm font-['Manrope']">{s.name}</span>
                  <span className="text-[10px] font-bold font-['Manrope'] px-1.5 py-0.5 rounded-lg" style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}>
                    {s.frequency}
                  </span>
                </div>
                <div className="text-xs text-[#5C665A] font-['Manrope'] truncate">{s.benefit}</div>
              </div>
              <svg className={`w-4 h-4 text-[#9CA3AF] flex-shrink-0 transition-transform ${expanded === s.id ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
            </button>

            {expanded === s.id && (
              <div className="px-4 pb-4 border-t border-[#F3EDE0] space-y-3 pt-3">
                <div>
                  <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-0.5">Full Name</div>
                  <div className="text-xs font-semibold text-[#1C241B] font-['Manrope']">{s.fullName}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-0.5">Who can apply</div>
                  <div className="text-xs text-[#5C665A] font-['Manrope']">{s.who}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1.5">Eligibility Checklist</div>
                  <ul className="space-y-1.5">
                    {s.eligibility.map((e, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-[#5C665A] font-['Manrope']">
                        <span className="mt-0.5 text-[#15803D]">✓</span>{e}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide mb-1.5">Documents Needed</div>
                  <div className="flex flex-wrap gap-1.5">
                    {s.documents.map((d, i) => (
                      <span key={i} className="bg-[#F9F5EE] border border-[#E6DFD1] text-[#5C665A] text-[10px] font-semibold font-['Manrope'] px-2 py-0.5 rounded-lg">{d}</span>
                    ))}
                  </div>
                </div>
                <div className="bg-[#F9F5EE] rounded-xl p-3 space-y-1">
                  <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] uppercase tracking-wide">How to Apply</div>
                  <div className="text-xs text-[#1C241B] font-['Manrope']">{s.howToApply}</div>
                  <div className="text-xs text-[#5C665A] font-['Manrope']">📞 Helpline: <strong>{s.helpline}</strong></div>
                </div>
              </div>
            )}
          </div>
        ))}

        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3">
          <p className="text-[11px] text-[#92400E] font-['Manrope'] leading-relaxed">
            ⚠️ Eligibility criteria and benefit amounts may change. Always verify with your local agriculture department or gram panchayat before applying.
          </p>
        </div>
      </div>
    </div>
  );
}
