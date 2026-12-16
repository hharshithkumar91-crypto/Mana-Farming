import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const PROFILE_KEY = "mf_profile";

function loadProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; } catch { return {}; }
}

const DISTRICTS = [
  "Guntur", "Krishna", "Kurnool", "Nellore", "Prakasam", "Anantapur", "Chittoor", "Kadapa", "East Godavari", "West Godavari",
  "Warangal", "Karimnagar", "Nalgonda", "Medak", "Khammam", "Nizamabad", "Adilabad", "Hyderabad",
];

const ROLES = [
  { id: "farmer", label: "Farmer", desc: "I grow crops and sell produce" },
  { id: "buyer", label: "Buyer", desc: "I purchase farm produce & inputs" },
  { id: "trader", label: "Agri Trader", desc: "Wholesale buying & selling" },
];

export default function Profile({ dark, toggleTheme }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(loadProfile);
  const [authMethod, setAuthMethod] = useState("otp"); // otp | email | google
  const [authInput, setAuthInput] = useState({ phone: "", otp: "", email: "", password: "", name: "" });
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [saved, setSaved] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;

  const isSignedIn = Boolean(profile.signedIn && localStorage.getItem("mf_token"));

  const sendOtpRequest = async () => {
    setAuthError("");
    if (!apiUrl) return setAuthError("Secure sign-in is unavailable: the authentication server is not configured. Demo sign-in has been disabled.");
    if (!/^\\d{10}$/.test(authInput.phone)) return setAuthError("Enter a valid 10-digit Indian mobile number");
    try {
      const res = await fetch(`${apiUrl}/v1/auth/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: authInput.phone }),
      });
      const data = await res.json();
      if (!res.ok) return setAuthError(data.error || "Failed to send OTP");
      setOtpSent(true);
    } catch {
      setAuthError("Unable to reach authentication server");
    }
  };

  const handleSignIn = async (method) => {
    setAuthError("");
    if (!apiUrl) return setAuthError("Secure sign-in is unavailable: the authentication server is not configured. No demo account will be created.");
    if (method === "google") return setAuthError("Google sign-in is not connected yet. Please use server-verified mobile OTP or email sign-in.");
    try {
      let endpoint = "";
      let body = {};
      if (method === "otp") {
        if (!/^\\d{10}$/.test(authInput.phone) || !/^\\d{6}$/.test(authInput.otp)) {
          return setAuthError("Enter a valid 10-digit phone number and 6-digit OTP.");
        }
        endpoint = "/v1/auth/otp/verify";
        body = { phone: authInput.phone, otp: authInput.otp, name: authInput.name };
      } else if (method === "email") {
        if (!authInput.email || !authInput.password) return setAuthError("Email and password required");
        endpoint = "/v1/auth/login";
        body = { email: authInput.email, password: authInput.password };
      } else {
        return setAuthError("Unsupported sign-in method.");
      }
      const res = await fetch(`${apiUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) return setAuthError(data.error || "Sign-in failed");
      if (!data.token || !data.user) return setAuthError("The server did not return a verified session. Sign-in was not completed.");
      localStorage.setItem("mf_token", data.token);
      const next = { ...data.user, signedIn: true, authMethod: method };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      setProfile(next);
      setAuthInput({ phone: "", otp: "", email: "", password: "", name: "" });
      setOtpSent(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setAuthError("Authentication server is unavailable. Please try again later.");
    }
  };

  const update = (key, val) => setProfile((p) => ({ ...p, [key]: val }));

  const saveProfile = () => {
    if (!localStorage.getItem("mf_token")) return setAuthError("Please complete server-verified sign-in before saving an account profile.");
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...profile, signedIn: true }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const signOut = () => {
    localStorage.removeItem(PROFILE_KEY);
    setProfile({});
  };

  return (
    <div className="min-h-screen bg-[#FEFDF8] dark:bg-[#0F1713] pb-24">
      <header className="bg-white dark:bg-[#16201B] border-b border-[#E8E2D6] dark:border-[#26352D] sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-xs font-bold text-[#15803D] dark:text-[#74C69D] bg-[#E9F2EC] dark:bg-[#1E3529] px-2.5 py-1.5 rounded-lg">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-[#1A1A1A] dark:text-white font-heading">My Account</h1>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-body">Profile, sign-in & farm preferences</p>
            </div>
          </div>
          {toggleTheme && (
            <button onClick={toggleTheme} className="px-3 py-1.5 rounded-xl border border-[#E8E2D6] dark:border-[#26352D] text-xs font-bold font-heading">
              {dark ? "☀️ Light" : "🌙 Dark"}
            </button>
          )}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        {saved && (
          <div className="bg-[#E9F2EC] border border-[#BBF7D0] rounded-2xl p-3 text-xs font-bold text-[#15803D] font-heading">
            ✅ Account updated successfully!
          </div>
        )}

        {/* Sign In / Sign Up Card when not signed in */}
        {!isSignedIn ? (
          <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold font-heading">Sign in to Mana Farming</h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-body mt-0.5">
                Choose Google, Email & Password, or Indian Mobile (+91) OTP
              </p>
            </div>

            <div className="flex gap-1 bg-[#F7F4ED] dark:bg-[#0F1713] p-1 rounded-xl">
              {[
                { id: "otp", label: "+91 Mobile OTP" },
                { id: "email", label: "Email" },
                { id: "google", label: "Google" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setAuthMethod(m.id)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold font-heading transition-all ${
                    authMethod === m.id ? "bg-white dark:bg-[#1E2B24] text-[#15803D] dark:text-white shadow-sm" : "text-[#6B7280]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {authMethod === "otp" && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={authInput.name}
                  onChange={(e) => setAuthInput({ ...authInput, name: e.target.value })}
                  className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none"
                />
                <div className="flex gap-2">
                  <span className="bg-[#F7F4ED] dark:bg-[#1E2B24] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs font-bold">+91</span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={authInput.phone}
                    onChange={(e) => setAuthInput({ ...authInput, phone: e.target.value.replace(/\D/g, "") })}
                    className="flex-1 bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none"
                  />
                </div>
                {!otpSent ? (
                  <button
                    onClick={sendOtpRequest}
                    className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs"
                  >
                    Send OTP
                  </button>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={authInput.otp}
                      onChange={(e) => setAuthInput({ ...authInput, otp: e.target.value })}
                      className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none"
                    />
                    <button onClick={() => handleSignIn("otp")} className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs">
                      Verify & Sign In
                    </button>
                  </div>
                )}
              </div>
            )}

            {authMethod === "email" && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={authInput.name}
                  onChange={(e) => setAuthInput({ ...authInput, name: e.target.value })}
                  className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none"
                />
                <input
                  type="email"
                  placeholder="Email address"
                  value={authInput.email}
                  onChange={(e) => setAuthInput({ ...authInput, email: e.target.value })}
                  className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={authInput.password}
                  onChange={(e) => setAuthInput({ ...authInput, password: e.target.value })}
                  className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none"
                />
                <button onClick={() => handleSignIn("email")} className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs">
                  Sign In with Email
                </button>
              </div>
            )}

            {authMethod === "google" && (
              <button
                onClick={() => handleSignIn("google")}
                className="w-full bg-white dark:bg-[#1E2B24] border border-[#E8E2D6] dark:border-[#26352D] font-bold font-heading py-3 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <span>G</span> Google sign-in (not connected)
              </button>
            )}

            {authError && (
              <p className="text-xs font-semibold text-red-600">{authError}</p>
            )}
            <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] font-body">
              {apiUrl
                ? "🔒 Connected to Mana Farming authentication API."
                : "Demo authentication is disabled. Configure and test the secure backend before users can sign in."}
            </p>
          </div>
        ) : (
          <>
            {/* Profile Summary */}
            <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#E9F2EC] dark:bg-[#1E3529] rounded-2xl flex items-center justify-center text-2xl">🌾</div>
                <div>
                  <h2 className="text-sm font-extrabold font-heading">{profile.name || "Mana Farmer"}</h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-body">
                    {profile.phone || profile.email || "Verified Member"} · {profile.district || "Andhra Pradesh"}
                  </p>
                </div>
              </div>
              <button onClick={signOut} className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/30 px-3 py-1.5 rounded-xl">
                Sign Out
              </button>
            </div>

            {/* Profile Edit Form */}
            <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold font-heading">Farm & Seller Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B7280] block mb-1">Full Name</label>
                  <input type="text" value={profile.name || ""} onChange={(e) => update("name", e.target.value)}
                    className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2 text-xs outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B7280] block mb-1">District</label>
                  <select value={profile.district || ""} onChange={(e) => update("district", e.target.value)}
                    className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2 text-xs outline-none">
                    <option value="">Select district</option>
                    {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => update("role", r.id)}
                    className={`p-2.5 rounded-xl border text-left ${
                      profile.role === r.id ? "border-[#15803D] bg-[#E9F2EC] dark:bg-[#1E3529]" : "border-[#E8E2D6] dark:border-[#26352D]"
                    }`}
                  >
                    <p className="text-xs font-bold font-heading">{r.label}</p>
                    <p className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">{r.desc}</p>
                  </button>
                ))}
              </div>

              <button onClick={saveProfile} className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs">
                Save Changes
              </button>
            </div>
          </>
        )}

        {/* Quick Links to Farming Tools */}
        <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-4">
          <h3 className="text-sm font-bold font-heading mb-3">Farming Tools & Shortcuts</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {[
              { label: "Crop Research Library", path: "/research" },
              { label: "Weather & Wind", path: "/weather" },
              { label: "Mandi Prices", path: "/mandi" },
              { label: "Plant Doctor", path: "/scan" },
              { label: "Crop Advisor", path: "/advisor" },
              { label: "Profit Calculator", path: "/profit" },
              { label: "My Farm Calendar", path: "/farm" },
              { label: "Gov Schemes", path: "/schemes" },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl py-2.5 px-3 text-xs font-bold font-heading text-left hover:border-[#15803D]"
              >
                {item.label} →
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
