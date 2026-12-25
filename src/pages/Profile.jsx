import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import ThemeSwitcher from "../components/common/ThemeSwitcher.jsx";
import { useTheme } from "../themes/useTheme.js";

const PROFILE_KEY = "mf_profile";

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};
  } catch {
    return {};
  }
}

const DISTRICTS = [
  "Guntur", "Krishna", "Kurnool", "Nellore", "Prakasam", "Anantapur", "Chittoor", "Kadapa", "East Godavari", "West Godavari",
  "Warangal", "Karimnagar", "Nalgonda", "Medak", "Khammam", "Nizamabad", "Adilabad", "Hyderabad",
];

const ROLES = [
  { id: "farmer", label: "Farmer", desc: "Manage farms, grow crops & sell harvests" },
  { id: "buyer", label: "Buyer", desc: "Purchase farm produce, seeds & inputs" },
  { id: "seller", label: "Seller", desc: "Sell inputs, tools & wholesale produce" },
  { id: "student", label: "Student", desc: "Learn farming, log field trials & research" },
];

export default function Profile() {
  const navigate = useNavigate();
  const { dark, toggleTheme } = useTheme();
  const [profile, setProfile] = useState(loadProfile);
  const [authMethod, setAuthMethod] = useState("password"); // password | register | otp | google
  const [authInput, setAuthInput] = useState({
    phone: "",
    otp: "",
    password: "",
    name: "",
    email: "",
    district: "Guntur",
    role: "farmer",
  });
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;

  const isSignedIn = Boolean(profile.signedIn && localStorage.getItem("mf_token"));

  const completeSession = (data, method) => {
    localStorage.setItem("mf_token", data.token);
    const next = { ...(data.user || {}), signedIn: true, authMethod: method };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    setProfile(next);
    setAuthInput({ phone: "", otp: "", password: "", name: "", email: "", district: "Guntur", role: "farmer" });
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
          email: authInput.email.trim() || undefined,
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
        email: profile.email || "",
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

  const signOut = async () => {
    if (apiUrl) {
      await api.logout().catch(() => {});
    }
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem("mf_token");
    setProfile({});
    setConfirmDeactivate(false);
  };

  const handleLogoutAll = async () => {
    setAuthError("");
    setBusy(true);
    try {
      const res = await api.logoutAll();
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem("mf_token");
      setProfile({});
      setNotice(res?.message || "Signed out of all devices.");
    } catch (err) {
      setAuthError(err?.message || "Could not sign out all devices.");
    } finally {
      setBusy(false);
    }
  };

  const handleExportData = async () => {
    setAuthError("");
    setBusy(true);
    try {
      const payload = await api.exportAccount();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mana-farming-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice("Personal data JSON downloaded.");
    } catch (err) {
      setAuthError(err?.message || "Could not export account data.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivate = async () => {
    setAuthError("");
    setBusy(true);
    try {
      const res = await api.deactivateAccount();
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem("mf_token");
      setProfile({});
      setConfirmDeactivate(false);
      setNotice(res?.message || "Your account has been deactivated.");
    } catch (err) {
      setAuthError(err?.message || "Unable to deactivate account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <header className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] px-2.5 py-1.5 rounded-xl"
            >
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-display text-[#1E3D26] dark:text-white leading-tight">My Account</h1>
              <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">నా ఖాతా · Login, security & privacy controls</p>
            </div>
          </div>
          {toggleTheme && (
            <button
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-xl border border-[#DDD7C8] dark:border-[#2A362E] text-xs font-bold"
            >
              {dark ? "☀️ Light" : "🌙 Dark"}
            </button>
          )}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        {saved && (
          <div className="bg-[#E9F5EC] border border-[#BBF7D0] rounded-2xl p-3 text-xs font-bold text-[#15803D]">
            Account synced successfully with Mana Farming server.
          </div>
        )}
        {notice && (
          <div className="bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-3 text-xs font-bold text-[#72551B]">
            {notice}
          </div>
        )}

        {!isSignedIn ? (
          <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-5 space-y-4 shadow-card">
            <div>
              <h2 className="text-lg font-display text-[#1E3D26] dark:text-white">Sign in or Create Account</h2>
              <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">
                Protected by bcryptjs password hashing, strict role checks, and HttpOnly session cookies.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-[#FAF8F2] dark:bg-[#141A16] p-1 rounded-xl">
              {[
                { id: "password", label: "Sign In" },
                { id: "register", label: "New Account" },
                { id: "otp", label: "+91 OTP" },
                { id: "google", label: "Google" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setAuthMethod(m.id);
                    setAuthError("");
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    authMethod === m.id ? "bg-white dark:bg-[#232F27] text-[#1E3D26] dark:text-white shadow-sm" : "text-[#5B6B61]"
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
                      className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-3 text-sm outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Email (optional, kept private)"
                      value={authInput.email}
                      onChange={(e) => setAuthInput({ ...authInput, email: e.target.value })}
                      className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-3 text-sm outline-none"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={authInput.district}
                        onChange={(e) => setAuthInput({ ...authInput, district: e.target.value })}
                        className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-3 text-xs outline-none"
                      >
                        {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <select
                        value={authInput.role}
                        onChange={(e) => setAuthInput({ ...authInput, role: e.target.value })}
                        className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-3 text-xs outline-none"
                      >
                        {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                      </select>
                    </div>
                  </>
                )}

                <div className="flex gap-2">
                  <span className="bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-3 text-xs font-bold">+91</span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={authInput.phone}
                    onChange={(e) => setAuthInput({ ...authInput, phone: e.target.value.replace(/\D/g, "") })}
                    className="flex-1 bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-3 text-sm outline-none"
                  />
                </div>
                <input
                  type="password"
                  placeholder="Password (min 8 characters)"
                  value={authInput.password}
                  onChange={(e) => setAuthInput({ ...authInput, password: e.target.value })}
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-3 text-sm outline-none"
                />
                <button
                  disabled={busy}
                  onClick={() => handleAuthSubmit(authMethod)}
                  className="w-full bg-[#1E3D26] hover:bg-[#15803D] text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-50"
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
                  className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-3 text-sm outline-none"
                />
                <div className="flex gap-2">
                  <span className="bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-3 text-xs font-bold">+91</span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={authInput.phone}
                    onChange={(e) => setAuthInput({ ...authInput, phone: e.target.value.replace(/\D/g, "") })}
                    className="flex-1 bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-3 text-sm outline-none"
                  />
                </div>
                {!otpSent ? (
                  <button
                    disabled={busy}
                    onClick={sendOtpRequest}
                    className="w-full bg-[#1E3D26] text-white font-bold py-3 rounded-xl text-xs disabled:opacity-50"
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
                      className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3.5 py-3 text-sm outline-none"
                    />
                    <button
                      disabled={busy}
                      onClick={() => handleAuthSubmit("otp")}
                      className="w-full bg-[#1E3D26] text-white font-bold py-3 rounded-xl text-xs"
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
                className="w-full bg-white dark:bg-[#232F27] border border-[#DDD7C8] dark:border-[#2A362E] font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <span>G</span> Google sign-in (requires OAuth client setup)
              </button>
            )}

            {authError && (
              <p role="alert" className="text-xs font-semibold text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl p-3">
                {authError}
              </p>
            )}
            <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">
              {apiUrl
                ? "🔒 Connected to Mana Farming server (first request after idle may take ~30–40s to wake)."
                : "Authentication server URL (VITE_API_URL) is not configured."}
            </p>
          </div>
        ) : (
          <>
            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 flex items-center justify-between shadow-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#F2F5F0] dark:bg-[#232F27] rounded-2xl flex items-center justify-center text-2xl">🌾</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold">{profile.name || "Mana Farmer"}</h2>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E9F5EC] text-[#15803D]">
                      {profile.role || "farmer"}
                    </span>
                  </div>
                  <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">
                    {profile.phone ? `+91 ${profile.phone}` : "Verified Member"} · {profile.district || "Andhra Pradesh"}
                  </p>
                </div>
              </div>
              <button onClick={signOut} className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/30 px-3 py-1.5 rounded-xl">
                Sign Out
              </button>
            </div>

            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 space-y-3 shadow-card">
              <h3 className="text-sm font-bold">Farm & Seller Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#5B6B61] block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profile.name || ""}
                    onChange={(e) => update("name", e.target.value)}
                    className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5B6B61] block mb-1">Private Email</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={profile.email || ""}
                    onChange={(e) => update("email", e.target.value)}
                    className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5B6B61] block mb-1">District</label>
                  <select
                    value={profile.district || ""}
                    onChange={(e) => update("district", e.target.value)}
                    className="w-full bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-2.5 text-xs outline-none"
                  >
                    <option value="">Select district</option>
                    {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}

              <button
                disabled={busy}
                onClick={saveProfile}
                className="w-full bg-[#1E3D26] text-white font-bold py-3 rounded-xl text-xs disabled:opacity-50"
              >
                {busy ? "Saving..." : "Save Profile Changes"}
              </button>
            </div>

            {/* Account Privacy & Security Controls */}
            <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 space-y-3 shadow-card">
              <div>
                <h3 className="text-sm font-bold text-[#1E3D26] dark:text-white">Account Privacy & Security</h3>
                <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF] mt-0.5">
                  Private by default: mobile number, email, delivery addresses, farm records, and direct messages are restricted to your session or transaction participants.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  disabled={busy}
                  onClick={handleExportData}
                  className="bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] text-[#1E3D26] dark:text-[#86EFAC] text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  Download My Data (JSON)
                </button>
                <button
                  disabled={busy}
                  onClick={handleLogoutAll}
                  className="bg-[#FFF8E6] border border-[#EED9A1] text-[#72551B] text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  Log Out All Devices
                </button>
                {!confirmDeactivate ? (
                  <button
                    disabled={busy}
                    onClick={() => setConfirmDeactivate(true)}
                    className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-bold px-3.5 py-2 rounded-xl ml-auto"
                  >
                    Deactivate Account
                  </button>
                ) : (
                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      disabled={busy}
                      onClick={handleDeactivate}
                      className="bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-xl"
                    >
                      Confirm Deactivate
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeactivate(false)}
                      className="text-xs font-bold text-[#5B6B61] px-2 py-2"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        <div className="mf-card p-4 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--mf-text)]">Visual Theme System (5 Modes)</h3>
            <p className="text-[11px] text-[var(--mf-text-muted)] mt-0.5">
              Choose the interface style that suits your environment — saved automatically across sessions.
            </p>
          </div>
          <ThemeSwitcher variant="cards" />
        </div>

        <div className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 shadow-card">
          <h3 className="text-sm font-bold mb-3">Farming Tools & Shortcuts</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {[
              { label: "Mana AgriVerse 360", path: "/agriverse" },
              { label: "Product Journey", path: "/journey" },
              { label: "Start Farming Wizard", path: "/start" },
              { label: "Farming Academy", path: "/academy" },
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
                className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#E5E0D4] dark:border-[#2A362E] rounded-xl py-2.5 px-3 text-xs font-bold text-left hover:border-[#1E3D26]"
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
