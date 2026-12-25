import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { SourceBadge } from "../components/common/ThemeStates.jsx";

const LOCAL_FEEDBACK_KEY = "mf_feedback_reports";

const TABS = [
  { id: "about", label: "About Mana Farming" },
  { id: "privacy", label: "Privacy & Security" },
  { id: "terms", label: "Terms & Agronomy Disclaimer" },
  { id: "feedback", label: "Help & Report Issue" },
];

const FAQS = [
  {
    q: "How does Mana Plant Scanner handle my photos?",
    a: "Photos are first checked locally in your browser for size, brightness, and sharpness. Disease or species analysis only runs if a verified vision service is connected; otherwise no guess is fabricated.",
  },
  {
    q: "Are mandi prices or sensor readings ever guessed?",
    a: "No. Market price feeds, IoT sensors, and vision models show explicit unavailable states whenever no live provider or physical hardware signal is present.",
  },
  {
    q: "How do I export or delete my account data?",
    a: "Open My Account (/profile) while signed in to download your JSON data export, sign out of all devices, or deactivate your account.",
  },
];

export default function Support({ defaultTab }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab") || defaultTab || "about";
  const [tab, setTab] = useState(TABS.some((t) => t.id === requestedTab) ? requestedTab : "about");
  const [reports, setReports] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_FEEDBACK_KEY)) || []; } catch { return []; }
  });
  const [form, setForm] = useState({
    category: searchParams.get("topic") === "scanner"
      ? "scanner_issue"
      : searchParams.get("topic") === "crop"
        ? "incorrect_crop_info"
        : "bug_report",
    pagePath: location.pathname,
    summary: "",
    details: "",
  });
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const isAuth = Boolean(api.isConfigured() && localStorage.getItem("mf_token"));

  useEffect(() => {
    const next = searchParams.get("tab") || defaultTab;
    if (next && TABS.some((t) => t.id === next)) setTab(next);
  }, [searchParams, defaultTab]);

  useEffect(() => {
    if (!isAuth) return;
    api.getMyFeedback().then((res) => Array.isArray(res?.reports) && setReports(res.reports)).catch(() => {});
  }, [isAuth]);

  const selectTab = (id) => {
    setTab(id);
    setSearchParams({ tab: id });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    if (form.summary.trim().length < 5 || form.details.trim().length < 10) {
      return setStatusMsg("Please enter a brief summary (5+ chars) and clear details (10+ chars).");
    }

    if (api.isConfigured()) {
      setBusy(true);
      try {
        const res = await api.submitFeedback({
          category: form.category,
          pagePath: form.pagePath,
          summary: form.summary.trim(),
          details: form.details.trim(),
        });
        setReports((prev) => [res.report, ...prev]);
        setForm({ ...form, summary: "", details: "" });
        return setStatusMsg("Thank you — your report has been logged for review.");
      } catch (err) {
        setStatusMsg(err?.message || "Server unavailable; saved locally on this device instead.");
      } finally {
        setBusy(false);
      }
    }

    const localReport = {
      _id: `local_${Date.now()}`,
      ...form,
      summary: form.summary.trim(),
      details: form.details.trim(),
      status: "saved_locally",
      createdAt: new Date().toISOString(),
    };
    const next = [localReport, ...reports];
    setReports(next);
    localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(next));
    setForm({ ...form, summary: "", details: "" });
    setStatusMsg("Saved locally on this device.");
  };

  return (
    <div className="min-h-screen bg-[var(--mf-bg)] pb-24">
      <header style={{ backgroundColor: "var(--mf-header-bg)" }} className="sticky top-0 z-30 backdrop-blur-md border-b border-[var(--mf-border)]">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate("/")} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-display text-[var(--mf-text)]">Mana Trust, Help & Support</h1>
              <p className="text-xs text-[var(--mf-text-muted)]">About, data privacy, agronomy disclaimers, and issue reporting</p>
            </div>
          </div>
          <SourceBadge kind="verified" label="Transparent Policies" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 space-y-5">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                tab === t.id
                  ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                  : "mf-input hover:border-[var(--mf-accent)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "about" && (
          <section className="mf-card p-5 space-y-4 text-xs leading-relaxed text-[var(--mf-text-muted)]">
            <h2 className="text-lg font-display text-[var(--mf-text)]">About Mana Farming</h2>
            <p>
              Mana Farming is an India-first agricultural discovery, crop science, and farm-to-market platform built for farmers, students, buyers, sellers, and agricultural researchers.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="mf-surface-alt p-3.5">
                <p className="font-extrabold text-[var(--mf-text)]">Discover</p>
                <p className="mt-1">Explore ICAR-grounded crop calendars, Plant Science 360, and regional agro-climatic zones.</p>
              </div>
              <div className="mf-surface-alt p-3.5">
                <p className="font-extrabold text-[var(--mf-text)]">Identify</p>
                <p className="mt-1">Use Mana Plant Scanner to log visible fruits, growth stages, and validated vision checks.</p>
              </div>
              <div className="mf-surface-alt p-3.5">
                <p className="font-extrabold text-[var(--mf-text)]">Manage & Connect</p>
                <p className="mt-1">Maintain farm & water logs, trace harvest lot passports, and compare net buyer returns.</p>
              </div>
            </div>
            <div className="bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-3.5 text-[#72551B]">
              <strong>Public Farmer Helpline:</strong> India Kisan Call Centre is available toll-free at <strong>1800-180-1551</strong> (6 AM – 10 PM) for urgent crop and pest advisories.
            </div>
          </section>
        )}

        {tab === "privacy" && (
          <section className="mf-card p-5 space-y-3 text-xs leading-relaxed text-[var(--mf-text-muted)]">
            <h2 className="text-lg font-display text-[var(--mf-text)]">Privacy & Data Handling</h2>
            <p><strong className="text-[var(--mf-text)]">1. Account & Contact Details:</strong> Your phone number, email address, and delivery address are private by default and never displayed in public marketplace search results.</p>
            <p><strong className="text-[var(--mf-text)]">2. Farm, Water & Scan Records:</strong> Farm boundaries, water observations, IoT sensor tokens, and plant scan logs are scoped strictly to your authenticated user ID on the server.</p>
            <p><strong className="text-[var(--mf-text)]">3. Session Security:</strong> Passwords are hashed with strong salted hashing (`bcryptjs`), IoT device tokens are stored only as SHA-256 hashes, and sessions use HttpOnly cookies alongside revocable token versions.</p>
            <p><strong className="text-[var(--mf-text)]">4. Your Controls:</strong> Visit <button type="button" onClick={() => navigate("/profile")} className="underline font-bold text-[var(--mf-accent)]">My Account</button> anytime to export your personal data JSON, sign out of all devices, or deactivate your account.</p>
          </section>
        )}

        {tab === "terms" && (
          <section className="mf-card p-5 space-y-3 text-xs leading-relaxed text-[var(--mf-text-muted)]">
            <h2 className="text-lg font-display text-[var(--mf-text)]">Terms & Agronomy Disclaimer</h2>
            <p><strong className="text-[var(--mf-text)]">Educational & Screening Nature:</strong> Crop guides, Mana AI responses, scenario simulations, and Plant Scanner outputs are decision-support aids—never a substitute for certified laboratory soil testing or licensed agronomic prescriptions.</p>
            <p><strong className="text-[var(--mf-text)]">Chemical & Spray Safety:</strong> Always verify pesticide labels, waiting periods, and dosages with your local Krishi Vigyan Kendra (KVK) or Agriculture Extension Officer before application.</p>
            <p><strong className="text-[var(--mf-text)]">Marketplace Transparency:</strong> Sample preview items are explicitly labelled; real orders calculate line-item totals server-side from verified seller product records.</p>
          </section>
        )}

        {tab === "feedback" && (
          <div className="space-y-4">
            <section className="mf-card p-5 space-y-3">
              <h2 className="text-base font-extrabold text-[var(--mf-text)] font-heading">
                Report Incorrect Crop Data, Scanner Result, or Bug
              </h2>
              {statusMsg && (
                <p role="status" className="text-xs font-semibold text-[var(--mf-accent)] mf-surface-alt px-3 py-2">{statusMsg}</p>
              )}
              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mf-input rounded-xl px-3 py-2 font-semibold"
                  >
                    <option value="incorrect_crop_info">Incorrect Crop Information</option>
                    <option value="scanner_issue">Plant Scanner Issue / Mismatch</option>
                    <option value="marketplace_issue">Marketplace Listing Issue</option>
                    <option value="bug_report">App Bug / Broken Link</option>
                    <option value="other">General Feedback</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Short summary (e.g. Paddy variety note)"
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    className="mf-input rounded-xl px-3 py-2"
                  />
                </div>
                <textarea
                  rows={4}
                  placeholder="Describe what looks incorrect, which district/crop you checked, or what happened..."
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  className="w-full mf-input rounded-xl px-3 py-2"
                />
                <button disabled={busy} type="submit" className="mf-btn-primary px-5 py-2.5 rounded-xl text-xs">
                  {busy ? "Submitting…" : "Submit Feedback Report"}
                </button>
              </form>
            </section>

            <section className="mf-card p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[var(--mf-text)]">Frequently Asked Questions</h3>
              <div className="space-y-2.5 text-xs">
                {FAQS.map((f) => (
                  <div key={f.q} className="mf-surface-alt p-3.5">
                    <p className="font-extrabold text-[var(--mf-text)]">{f.q}</p>
                    <p className="text-[var(--mf-text-muted)] mt-1 leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            {reports.length > 0 && (
              <section className="mf-card p-4 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--mf-text-muted)]">
                  Your Submitted Reports ({reports.length})
                </h3>
                {reports.slice(0, 5).map((r) => (
                  <div key={r._id} className="mf-surface-alt p-3 text-xs flex justify-between gap-2">
                    <div>
                      <p className="font-bold text-[var(--mf-text)]">{r.summary}</p>
                      <p className="text-[11px] text-[var(--mf-text-muted)]">{r.category}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-[var(--mf-accent)]">{r.status}</span>
                  </div>
                ))}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
