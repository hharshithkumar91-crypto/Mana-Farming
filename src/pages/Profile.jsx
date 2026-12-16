import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

const PROFILE_KEY = "mf_profile";

function loadProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; } catch { return {}; }
}

const DISTRICTS = [
  "Guntur", "Krishna", "Kurnool", "Nellore", "Prakasam", "Anantapur", "Chittoor", "Kadapa", "East Godavari", "West Godavari",
  "Warangal", "Karimnagar", "Nalgonda", "Medak", "Khammam", "Nizamabad", "Adilabad", "Hyderabad",
];

const ROLES = [
  { id: "farmer", label: "Farmer", desc: "Manage farms, grow crops & sell harvests" },
  { id: "buyer", label: "Buyer", desc: "Purchase farm produce, seeds & inputs" },
  { id: "seller", label: "Seller / Student", desc: "Sell inputs/produce or share field projects" },
];

export default function Profile({ dark, toggleTheme }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(loadProfile);
  const [authMethod, setAuthMethod] = useState("password"); // password | register | otp | google
  const [authInput, setAuthInput] = useState({ phone: "", otp: "", password: "", name: "", district: "Guntur", role: "farmer" });
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;

  const isSignedIn = Boolean(profile.signedIn && localStorage.getItem("mf_token"));

  const completeSession = (data, method) => {
    localStorage.setItem("mf_token", data.token);
    const next = { ...(data.user || {}), signedIn: true, authMethod: method };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    setProfile(next);
    setAuthInput({ phone: "", otp: "", password: "", name: "", district: "Guntur", role: "farmer" });
    setOtpSent(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const sendOtpRequest = async () => {
    setAuthError("");
    if (!apiUrl) return setAuthError("Authentication server is not configured.");
    if (!/^\d{10}$/.test(authInput.phone)) return setAuthError("Enter a valid 10-digit Indian mobile number.");
    setBusy(true);
    try {
      await api.sendOtp({ phone: authInput.phone });
      setOtpSent(true);
    } catch (err) {
      setAuthError(err?.message || "SMS OTP is temporarily unavailable. Use Mobile + Password login.");
    } finally {
      setBusy(false);
    }
  };

  const handleAuthSubmit = async (method) => {
    setAuthError("");
    if (!apiUrl) return setAuthError("Authentication server is not configured yet.");
    if (method === "google") {
      return setAuthError("Google OAuth sign-in is not connected yet. Use Mobile + Password or Create Account.");
    }

    setBusy(true);
    try {
      if (method === "password") {
        if (!/^\d{10}$/.test(authInput.phone) || authInput.password.length < 8) {
          return setAuthError("Enter your 10-digit mobile number and password (at least 8 characters).");
        }
        const data = await api.login({ phone: authInput.phone, password: authInput.password });
        if (!data.token || !data.user) return setAuthError("Server did not issue a valid session.");
        completeSession(data, "password");
      } else if (method === "register") {
        if (!authInput.name.trim() || !/^\d{10}$/.test(authInput.phone) || authInput.password.length < 8) {
          return setAuthError("Enter your name, 10-digit mobile number, and an 8+ character password.");
        }
        const data = await api.register({
          name: authInput.name.trim(),
          phone: authInput.phone,
          password: authInput.password,
          district: authInput.district,
          role: authInput.role,
        });
        if (!data.token || !data.user) return setAuthError("Account registration did not return a session.");
        completeSession(data, "register");
      } else if (method === "otp") {
        if (!/^\d{10}$/.test(authInput.phone) || !/^\d{6}$/.test(authInput.otp)) {
          return setAuthError("Enter a valid 10-digit mobile number and 6-digit OTP.");
        }
        const data = await api.verifyOtp({
          phone: authInput.phone,
          otp: authInput.otp,
          name: authInput.name,
          district: authInput.district,
          role: authInput.role,
        });
        if (!data.token || !data.user) return setAuthError("OTP verification failed.");
        completeSession(data, "otp");
      }
    } catch (err) {
      setAuthError(err?.message || "Unable to complete authentication. Note: Free backend may take ~30s to wake up.");
    } finally {
      setBusy(false);
    }
  };

  const update = (key, val) => setProfile((p) => ({ ...p, [key]: val }));

  const saveProfile = async () => {
    setAuthError("");
    if (!localStorage.getItem("mf_token")) {
      return setAuthError("Sign in first to save changes to your account.");
    }
    setBusy(true);
    try {
      const { user } = await api.updateMe({
        name: profile.name || "",
        district: profile.district || "",
        language: profile.language || "en",
      });
      const next = { ...profile, ...(user || {}), signedIn: true };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      setProfile(next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setAuthError(err?.message || "Could not update account on server.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem("mf_token");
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
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-body">నా ఖాతా · Account login, role & farm profile</p>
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
            ✅ Account synced successfully with Mana Farming server!
          </div>
        )}

        {!isSignedIn ? (
          <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold font-heading">Sign in or Create Account</h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-body mt-0.5">
                Use your 10-digit Indian mobile number & password connected to MongoDB Atlas.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-[#F7F4ED] dark:bg-[#0F1713] p-1 rounded-xl">
              {[
                { id: "password", label: "Sign In" },
                { id: "register", label: "New Account" },
                { id: "otp", label: "+91 OTP" },
                { id: "google", label: "Google" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => { setAuthMethod(m.id); setAuthError(""); }}
                  className={`py-2 rounded-lg text-xs font-bold font-heading transition-all ${
                    authMethod === m.id ? "bg-white dark:bg-[#1E2B24] text-[#15803D] dark:text-white shadow-sm" : "text-[#6B7280]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {(authMethod === "password" || authMethod === "register") && (
              <div className="space-y-3">
                {authMethod === "register" && (
                  <>
                    <input
                      type="text"
                      placeholder="Full Name (మీ పేరు)"
                      value={authInput.name}
                      onChange={(e) => setAuthInput({ ...authInput, name: e.target.value })}
                      className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-sm outline-none"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={authInput.district}
                        onChange={(e) => setAuthInput({ ...authInput, district: e.target.value })}
                        className="bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-xs outline-none"
                      >
                        {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <select
                        value={authInput.role}
                        onChange={(e) => setAuthInput({ ...authInput, role: e.target.value })}
                        className="bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-xs outline-none"
                      >
                        {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                      </select>
                    </div>
                  </>
                )}

                <div className="flex gap-2">
                  <span className="bg-[#F7F4ED] dark:bg-[#1E2B24] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-xs font-bold">+91</span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={authInput.phone}
                    onChange={(e) => setAuthInput({ ...authInput, phone: e.target.value.replace(/\D/g, "") })}
                    className="flex-1 bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-sm outline-none"
                  />
                </div>
                <input
                  type="password"
                  placeholder="Password (min 8 characters)"
                  value={authInput.password}
                  onChange={(e) => setAuthInput({ ...authInput, password: e.target.value })}
                  className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-sm outline-none"
                />
                <button
                  disabled={busy}
                  onClick={() => handleAuthSubmit(authMethod)}
                  className="w-full bg-[#15803D] text-white font-bold font-heading py-3.5 rounded-xl text-sm disabled:opacity-50"
                >
                  {busy ? "Please wait..." : authMethod === "register" ? "Create Account & Continue" : "Sign In"}
                </button>
              </div>
            )}

            {authMethod === "otp" && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={authInput.name}
                  onChange={(e) => setAuthInput({ ...authInput, name: e.target.value })}
                  className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-sm outline-none"
                />
                <div className="flex gap-2">
                  <span className="bg-[#F7F4ED] dark:bg-[#1E2B24] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-xs font-bold">+91</span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={authInput.phone}
                    onChange={(e) => setAuthInput({ ...authInput, phone: e.target.value.replace(/\D/g, "") })}
                    className="flex-1 bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-sm outline-none"
                  />
                </div>
                {!otpSent ? (
                  <button
                    disabled={busy}
                    onClick={sendOtpRequest}
                    className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs disabled:opacity-50"
                  >
                    {busy ? "Checking OTP Service..." : "Send OTP"}
                  </button>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      value={authInput.otp}
                      onChange={(e) => setAuthInput({ ...authInput, otp: e.target.value.replace(/\D/g, "") })}
                      className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-3 text-sm outline-none"
                    />
                    <button
                      disabled={busy}
                      onClick={() => handleAuthSubmit("otp")}
                      className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs"
                    >
                      Verify & Sign In
                    </button>
                  </div>
                )}
              </div>
            )}

            {authMethod === "google" && (
              <button
                onClick={() => handleAuthSubmit("google")}
                className="w-full bg-white dark:bg-[#1E2B24] border border-[#E8E2D6] dark:border-[#26352D] font-bold font-heading py-3 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <span>G</span> Google sign-in (requires OAuth client setup)
              </button>
            )}

            {authError && (
              <p role="alert" className="text-xs font-semibold text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl p-3">
                {authError}
              </p>
            )}
            <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] font-body">
              {apiUrl
                ? "🔒 Connected to Mana Farming server (first request after idle may take ~30–40s to wake)."
                : "Authentication server URL (VITE_API_URL) is not configured."}
            </p>
          </div>
        ) : (
          <>
            <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#E9F2EC] dark:bg-[#1E3529] rounded-2xl flex items-center justify-center text-2xl">🌾</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold font-heading">{profile.name || "Mana Farmer"}</h2>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#ECF5EE] text-[#15803D]">
                      {profile.role || "farmer"}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-body">
                    {profile.phone ? `+91 ${profile.phone}` : "Verified Member"} · {profile.district || "Andhra Pradesh"}
                  </p>
                </div>
              </div>
              <button onClick={signOut} className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/30 px-3 py-1.5 rounded-xl">
                Sign Out
              </button>
            </div>

            <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold font-heading">Farm & Seller Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B7280] block mb-1">Full Name</label>
                  <input type="text" value={profile.name || ""} onChange={(e) => update("name", e.target.value)}
                    className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B7280] block mb-1">District</label>
                  <select value={profile.district || ""} onChange={(e) => update("district", e.target.value)}
                    className="w-full bg-[#FEFDF8] dark:bg-[#0F1713] border border-[#E8E2D6] dark:border-[#26352D] rounded-xl px-3 py-2.5 text-xs outline-none">
                    <option value="">Select district</option>
                    {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}

              <button disabled={busy} onClick={saveProfile} className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs disabled:opacity-50">
                {busy ? "Saving..." : "Save Profile Changes"}
              </button>
            </div>
          </>
        )}

        <div className="bg-white dark:bg-[#16201B] border border-[#E8E2D6] dark:border-[#26352D] rounded-2xl p-4">
          <h3 className="text-sm font-bold font-heading mb-3">Farming Tools & Shortcuts</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {[
              { label: "My Multiple Farms", path: "/farm" },
              { label: "Student Hub", path: "/students" },
              { label: "Crop Research Library", path: "/research" },
              { label: "Weather & Wind", path: "/weather" },
              { label: "Mandi Prices", path: "/mandi" },
              { label: "Crop Doctor 2.0", path: "/scan" },
              { label: "Profit Compare", path: "/profit" },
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
