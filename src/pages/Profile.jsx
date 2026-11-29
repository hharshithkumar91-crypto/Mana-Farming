import React, { useState } from "react";

const PROFILE_KEY = "mf_profile";

function loadProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; } catch { return {}; }
}

const DISTRICTS = [
  "Guntur", "Krishna", "Kurnool", "Nellore", "Prakasam", "Anantapur", "Chittoor", "Kadapa", "Srikakulam", "Vizianagaram", "Visakhapatnam", "East Godavari", "West Godavari",
  "Warangal", "Karimnagar", "Nalgonda", "Medak", "Khammam", "Nizamabad", "Adilabad", "Mahbubnagar", "Ranga Reddy", "Hyderabad",
];

const ROLES = [
  { id: "farmer", label: "Farmer 🌾", desc: "I grow crops and produce" },
  { id: "buyer", label: "Buyer 🛒", desc: "I purchase farm produce" },
  { id: "trader", label: "Trader 🏪", desc: "I buy and resell produce" },
];

export default function Profile() {
  const [profile, setProfile] = useState(loadProfile);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);

  const update = (key, val) => setProfile((p) => ({ ...p, [key]: val }));

  const save = () => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const logout = () => {
    if (window.confirm("Clear profile data?")) {
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem("mf_cart");
      localStorage.removeItem("mf_orders");
      localStorage.removeItem("mf_listings");
      setProfile({});
    }
  };

  const hasProfile = profile.name || profile.phone;

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24">
      <div className="bg-white border-b border-[#E6DFD1] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-[#1C241B] font-['Manrope']">My Profile</h1>
            <p className="text-xs text-[#5C665A] font-['Manrope']">Your farming identity</p>
          </div>
          {hasProfile && !editing && (
            <button onClick={() => setEditing(true)}
              className="text-xs font-bold text-[#166534] font-['Manrope'] bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-1.5 rounded-xl">
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {saved && (
          <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-3 flex items-center gap-2">
            <span className="text-lg">✅</span>
            <p className="text-sm font-semibold text-[#166534] font-['Manrope']">Profile saved!</p>
          </div>
        )}

        {/* Avatar */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-16 h-16 bg-[#F0FDF4] border-2 border-[#BBF7D0] rounded-2xl flex items-center justify-center text-3xl">
            {profile.role === "buyer" ? "🛒" : profile.role === "trader" ? "🏪" : "🌾"}
          </div>
          <div>
            <div className="font-bold text-[#1C241B] text-base font-['Manrope']">{profile.name || "Your Name"}</div>
            <div className="text-xs text-[#5C665A] font-['Manrope'] mt-0.5">{profile.district || "District not set"}</div>
            <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] mt-0.5 capitalize">{profile.role || "farmer"}</div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-[#1C241B] text-sm font-['Manrope']">Personal Details</h2>
          {[
            { label: "Full Name", key: "name", placeholder: "e.g. Raju Reddy", type: "text" },
            { label: "Mobile Number", key: "phone", placeholder: "10-digit mobile number", type: "tel" },
            { label: "Farm Size (acres)", key: "farmSize", placeholder: "e.g. 5", type: "number" },
          ].map((f) => (
            <div key={f.key}>
              <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">{f.label}</label>
              <input type={f.type} placeholder={f.placeholder} value={profile[f.key] || ""}
                onChange={(e) => update(f.key, e.target.value)}
                disabled={hasProfile && !editing}
                className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#166534]/30 disabled:opacity-60" />
            </div>
          ))}
          <div>
            <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">District</label>
            <select value={profile.district || ""} onChange={(e) => update("district", e.target.value)}
              disabled={hasProfile && !editing}
              className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none disabled:opacity-60">
              <option value="">Select your district</option>
              {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {/* Role */}
        <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-[#1C241B] text-sm font-['Manrope']">I am a...</h2>
          <div className="space-y-2">
            {ROLES.map((r) => (
              <button key={r.id} onClick={() => (!hasProfile || editing) && update("role", r.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                  profile.role === r.id ? "bg-[#F0FDF4] border-[#166534]" : "bg-[#F9F5EE] border-[#E6DFD1]"
                } ${hasProfile && !editing ? "opacity-70" : ""}`}>
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${profile.role === r.id ? "bg-[#166534] border-[#166534]" : "border-[#D1D5DB]"}`} />
                <div>
                  <div className="text-sm font-bold text-[#1C241B] font-['Manrope']">{r.label}</div>
                  <div className="text-xs text-[#5C665A] font-['Manrope']">{r.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Privacy note */}
        <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-3">
          <p className="text-[11px] text-[#166534] font-['Manrope'] leading-relaxed">
            🔒 <strong>Privacy:</strong> Your profile data is stored only on this device. No passwords or sensitive data are saved.
          </p>
        </div>

        {(!hasProfile || editing) && (
          <button onClick={save}
            className="w-full bg-[#166534] text-white font-bold font-['Manrope'] py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
            Save Profile
          </button>
        )}

        {hasProfile && (
          <button onClick={logout}
            className="w-full bg-white border border-[#FECACA] text-[#DC2626] font-bold font-['Manrope'] py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
            Clear Profile Data
          </button>
        )}
      </div>
    </div>
  );
}
