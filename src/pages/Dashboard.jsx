import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { SourceBadge } from "../components/common/ThemeStates.jsx";
import ThemeSwitcher from "../components/common/ThemeSwitcher.jsx";
import FarmJournalTimeline from "../features/dashboards/FarmJournalTimeline.jsx";
import {
  AGRICULTURAL_WORLDS,
  DEFAULT_MODULE_PREFS,
  loadModulePrefs,
  moveWorldOrder,
  normalizeModulePrefs,
  saveModulePrefs,
} from "../utils/modulePrefs.js";

const ROLE_DASHBOARDS = {
  farmer: {
    title: "Farmer Workspace",
    subtitle: "Manage your farms, plant scans, irrigation logs, and direct crop sales",
    quickActions: [
      { label: "Scan a Plant", path: "/scan", primary: true },
      { label: "My Farms & Water", path: "/farm" },
      { label: "Product Journey Lot", path: "/journey" },
      { label: "Compare Net Profit", path: "/profit" },
      { label: "Mana AI Mentor", path: "/ai" },
    ],
  },
  student: {
    title: "Student Learning Workspace",
    subtitle: "Continue Academy lessons, explore Plant Science 360, and publish field trials",
    quickActions: [
      { label: "Mana Academy", path: "/academy", primary: true },
      { label: "Plant Science 360", path: "/agriverse" },
      { label: "Research Collaboration", path: "/students" },
      { label: "Crop Library", path: "/research" },
      { label: "Scan Plant Sample", path: "/scan" },
    ],
  },
  buyer: {
    title: "Buyer Workspace",
    subtitle: "Discover farm produce, post crop requirements, and verify batch passports",
    quickActions: [
      { label: "Browse Marketplace", path: "/market", primary: true },
      { label: "Post Buyer Demand", path: "/journey" },
      { label: "Verify Lot Code", path: "/journey" },
      { label: "Seller Messages", path: "/messages" },
      { label: "Mandi Reference", path: "/mandi" },
    ],
  },
  seller: {
    title: "Seller Workspace",
    subtitle: "Manage listings, stock inventory, buyer enquiries, and order fulfilment",
    quickActions: [
      { label: "Seller Centre", path: "/sell", primary: true },
      { label: "Buyer Messages", path: "/messages" },
      { label: "Buyer Demand Board", path: "/journey" },
      { label: "Marketplace View", path: "/market" },
      { label: "Transport & Storage", path: "/transport" },
    ],
  },
  expert: {
    title: "Research & Expert Workspace",
    subtitle: "Review crop studies, regional calendars, and collaborative field observations",
    quickActions: [
      { label: "Research Notes", path: "/students", primary: true },
      { label: "Crop Universe", path: "/research" },
      { label: "India Explorer", path: "/agriverse?tab=india" },
      { label: "Mana AI Copilot", path: "/ai" },
      { label: "Plant Scanner", path: "/scan" },
    ],
  },
  admin: {
    title: "Administrator Console",
    subtitle: "Server-verified platform overview, user moderation, and marketplace checks",
    quickActions: [
      { label: "Account & Security", path: "/profile", primary: true },
      { label: "Marketplace Audit", path: "/market" },
      { label: "Research Notes", path: "/students" },
      { label: "Crop Library", path: "/research" },
    ],
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_profile")) || {}; } catch { return {}; }
  });
  const [metrics, setMetrics] = useState({ farms: 0, harvests: 0, scans: 0, orders: 0, products: 0 });
  const [journalData, setJournalData] = useState({ scans: [], waterLogs: [], harvests: [] });
  const [modulePrefs, setModulePrefs] = useState(loadModulePrefs);
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mf_notification_prefs")) || {
        cropCalendar: true,
        waterAlerts: true,
        enquiries: true,
        security: true,
      };
    } catch {
      return { cropCalendar: true, waterAlerts: true, enquiries: true, security: true };
    }
  });
  const [adminStats, setAdminStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isAuth = Boolean(profile?.signedIn && localStorage.getItem("mf_token") && api.isConfigured());
  const roleKey = ROLE_DASHBOARDS[profile?.role] ? profile.role : "farmer";
  const cfg = ROLE_DASHBOARDS[roleKey];

  useEffect(() => {
    if (!isAuth) {
      try {
        const localPlots = JSON.parse(localStorage.getItem("mf_plots")) || [];
        const localScans = JSON.parse(localStorage.getItem("mf_plant_scans")) || [];
        const localWater = JSON.parse(localStorage.getItem("mf_water_logs")) || [];
        const localOrders = JSON.parse(localStorage.getItem("mf_orders")) || [];
        setMetrics({
          farms: localPlots.length,
          harvests: 0,
          scans: localScans.length,
          orders: localOrders.length,
          products: 0,
        });
        setJournalData({ scans: localScans, waterLogs: localWater, harvests: [] });
      } catch {
        // Keep zero defaults safely
      }
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      api.me().catch(() => null),
      api.getFarms().catch(() => ({ farms: [] })),
      api.getHarvests().catch(() => ({ harvests: [] })),
      api.getScanHistory().catch(() => ({ scans: [] })),
      api.getWaterLogs().catch(() => ({ logs: [] })),
      api.getOrders().catch(() => ({ orders: [] })),
      api.getMyProducts().catch(() => ({ products: [] })),
    ])
      .then(([meRes, farmsRes, harvestsRes, scansRes, waterRes, ordersRes, prodRes]) => {
        if (!active) return;
        if (meRes?.user) {
          const next = { ...profile, ...meRes.user, signedIn: true };
          setProfile(next);
          localStorage.setItem("mf_profile", JSON.stringify(next));
          if (meRes.user.modulePrefs) {
            setModulePrefs(saveModulePrefs(normalizeModulePrefs(meRes.user.modulePrefs)));
          }
          if (meRes.user.role === "admin") {
            api.adminOverview().then((ov) => active && setAdminStats(ov)).catch(() => {});
          }
        }
        setMetrics({
          farms: (farmsRes?.farms || []).length,
          harvests: (harvestsRes?.harvests || []).length,
          scans: (scansRes?.scans || []).length,
          orders: (ordersRes?.orders || []).length,
          products: (prodRes?.products || []).length,
        });
        setJournalData({
          scans: scansRes?.scans || [],
          waterLogs: waterRes?.logs || [],
          harvests: harvestsRes?.harvests || [],
        });
      })
      .catch((err) => {
        if (active) setError(err?.message || "Unable to load workspace summary.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const selectPreviewRole = (nextRole) => {
    if (isAuth) return; // Signed-in roles are strictly server-enforced
    const next = { ...profile, role: nextRole };
    setProfile(next);
    localStorage.setItem("mf_profile", JSON.stringify(next));
  };

  const toggleNotifPref = (key) => {
    setNotifPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem("mf_notification_prefs", JSON.stringify(next));
      return next;
    });
  };

  const persistModulePrefs = (nextPrefs) => {
    const saved = saveModulePrefs(nextPrefs);
    setModulePrefs(saved);
    if (isAuth) {
      api.updateMe({ modulePrefs: saved }).catch(() => {});
    }
  };

  const toggleWorldPref = (worldId) => {
    if (worldId === "discovery") return;
    persistModulePrefs({
      ...modulePrefs,
      enabledWorlds: {
        ...modulePrefs.enabledWorlds,
        [worldId]: !modulePrefs.enabledWorlds[worldId],
      },
    });
  };

  const setLayoutStyle = (style) => {
    persistModulePrefs({ ...modulePrefs, layoutStyle: style });
  };

  const reorderWorld = (worldId, dir) => {
    persistModulePrefs({
      ...modulePrefs,
      worldOrder: moveWorldOrder(modulePrefs.worldOrder, worldId, dir),
    });
  };

  const restoreDefaultWorlds = () => {
    persistModulePrefs(DEFAULT_MODULE_PREFS);
  };

  const orderedWorlds = modulePrefs.worldOrder
    .map((id) => AGRICULTURAL_WORLDS.find((w) => w.id === id))
    .filter(Boolean);

  const activeAlerts = [
    ...journalData.waterLogs
      .filter((w) => w.soilMoisturePercent !== null && w.soilMoisturePercent !== undefined && w.soilMoisturePercent < (w.lowMoistureThreshold || 25))
      .slice(0, 3)
      .map((w) => ({
        id: `moisture-${w._id}`,
        text: `Low soil moisture (${w.soilMoisturePercent}%) recorded on ${new Date(w.recordedAt || Date.now()).toLocaleDateString("en-IN")}.`,
        path: "/farm",
      })),
    ...journalData.harvests
      .filter((h) => h.status === "ready")
      .slice(0, 2)
      .map((h) => ({
        id: `ready-${h._id}`,
        text: `${h.cropName} (${h.estimatedQuantityKg} kg) is marked ready for harvest.`,
        path: "/journey",
      })),
  ];

  return () => { active = false; };
  }, [isAuth]);

  const selectPreviewRole = (nextRole) => {
    if (isAuth) return; // Signed-in roles are strictly server-enforced
    const next = { ...profile, role: nextRole };
    setProfile(next);
    localStorage.setItem("mf_profile", JSON.stringify(next));
  };

  const toggleNotifPref = (key) => {
    setNotifPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem("mf_notification_prefs", JSON.stringify(next));
      return next;
    });
  };

  const persistModulePrefs = (nextPrefs) => {
    const saved = saveModulePrefs(nextPrefs);
    setModulePrefs(saved);
    if (isAuth) {
      api.updateMe({ modulePrefs: saved }).catch(() => {});
    }
  };

  const toggleWorldPref = (worldId) => {
    if (worldId === "discovery") return;
    persistModulePrefs({
      ...modulePrefs,
      enabledWorlds: {
        ...modulePrefs.enabledWorlds,
        [worldId]: !modulePrefs.enabledWorlds[worldId],
      },
    });
  };

  const setLayoutStyle = (style) => {
    persistModulePrefs({ ...modulePrefs, layoutStyle: style });
  };

  const reorderWorld = (worldId, dir) => {
    persistModulePrefs({
      ...modulePrefs,
      worldOrder: moveWorldOrder(modulePrefs.worldOrder, worldId, dir),
    });
  };

  const restoreDefaultWorlds = () => {
    persistModulePrefs(DEFAULT_MODULE_PREFS);
  };

  const orderedWorlds = modulePrefs.worldOrder
    .map((id) => AGRICULTURAL_WORLDS.find((w) => w.id === id))
    .filter(Boolean);

  const activeAlerts = [
    ...journalData.waterLogs
      .filter((w) => w.soilMoisturePercent !== null && w.soilMoisturePercent !== undefined && w.soilMoisturePercent < (w.lowMoistureThreshold || 25))
      .slice(0, 3)
      .map((w) => ({
        id: `moisture-${w._id}`,
        text: `Low soil moisture (${w.soilMoisturePercent}%) recorded on ${new Date(w.recordedAt || Date.now()).toLocaleDateString("en-IN")}.`,
        path: "/farm",
      })),
    ...journalData.harvests
      .filter((h) => h.status === "ready")
      .slice(0, 2)
      .map((h) => ({
        id: `ready-${h._id}`,
        text: `${h.cropName} (${h.estimatedQuantityKg} kg) is marked ready for harvest.`,
        path: "/journey",
      })),
  ];

  return (
    <div className="min-h-screen bg-[var(--mf-bg)] pb-24">
      <header style={{ backgroundColor: "var(--mf-header-bg)" }} className="sticky top-0 z-30 backdrop-blur-md border-b border-[var(--mf-border)]">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate("/")} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-display text-[var(--mf-text)]">{cfg.title}</h1>
              <p className="text-xs text-[var(--mf-text-muted)]">{cfg.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitcher variant="compact" />
            <button type="button" onClick={() => navigate("/profile")} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
              Account
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        {!isAuth && (
          <div className="bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#72551B]">Smart Onboarding · Choose Your Interest</p>
                <p className="text-xs text-[#72551B] mt-0.5">
                  Preview a workspace without a long registration form. Sign in anytime to sync with server-enforced permissions.
                </p>
              </div>
              <button type="button" onClick={() => navigate("/profile")} className="bg-[#1E3D26] text-white text-xs font-bold px-4 py-2 rounded-xl">
                Sign In / Register →
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "farmer", label: "Farmer" },
                { id: "student", label: "Student" },
                { id: "buyer", label: "Buyer" },
                { id: "seller", label: "Seller" },
                { id: "expert", label: "Researcher" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => selectPreviewRole(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                    roleKey === opt.id ? "bg-[#1E3D26] text-white border-[#1E3D26]" : "bg-white text-[#1E2923] border-[#EED9A1]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-2xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-900">
            {error}
          </div>
        )}

        {/* Summary Metrics (real counts only) */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="mf-card p-4">
            <p className="text-[11px] font-bold text-[var(--mf-text-muted)]">My Farms</p>
            <p className="text-2xl font-extrabold text-[var(--mf-text)] mt-1">{loading ? "…" : metrics.farms}</p>
          </div>
          <div className="mf-card p-4">
            <p className="text-[11px] font-bold text-[var(--mf-text-muted)]">Plant Scans</p>
            <p className="text-2xl font-extrabold text-[var(--mf-text)] mt-1">{loading ? "…" : metrics.scans}</p>
          </div>
          <div className="mf-card p-4">
            <p className="text-[11px] font-bold text-[var(--mf-text-muted)]">
              {roleKey === "seller" ? "My Listings" : "Harvest Plans"}
            </p>
            <p className="text-2xl font-extrabold text-[var(--mf-text)] mt-1">
              {loading ? "…" : roleKey === "seller" ? metrics.products : metrics.harvests}
            </p>
          </div>
          <div className="mf-card p-4">
            <p className="text-[11px] font-bold text-[var(--mf-text-muted)]">Saved Orders</p>
            <p className="text-2xl font-extrabold text-[var(--mf-text)] mt-1">{loading ? "…" : metrics.orders}</p>
          </div>
        </section>

        {/* Server-Verified Admin Overview */}
        {adminStats && (
          <section className="mf-card p-4 space-y-2 border-l-4 border-l-[var(--mf-gold)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[var(--mf-text)]">Server-Verified Platform Overview</h2>
              <SourceBadge kind="verified" label="Admin Verified" />
            </div>
            <p className="text-xs text-[var(--mf-text-muted)]">
              Users: <strong>{adminStats.users}</strong> · Products: <strong>{adminStats.products}</strong> · Orders: <strong>{adminStats.orders}</strong> · Farms: <strong>{adminStats.farms}</strong>
            </p>
          </section>
        )}

        {/* Quick Actions */}
        <section className="mf-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">Quick Actions for {profile?.name || "You"}</h2>
          <div className="flex flex-wrap gap-2.5">
            {cfg.quickActions.map((act) => (
              <button
                key={act.label}
                type="button"
                onClick={() => navigate(act.path)}
                className={`${act.primary ? "mf-btn-primary" : "mf-btn-secondary"} text-xs px-4 py-2.5 rounded-xl`}
              >
                {act.label} →
              </button>
            ))}
          </div>
        </section>

        {/* Mana Personalise — Optional Five Worlds */}
        <section className="mf-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">
                Mana Personalise (5 Optional Agricultural Worlds)
              </h2>
              <p className="text-[11px] text-[var(--mf-text-muted)]">
                Choose the modules you want in your workspace. Hiding a module never deletes your records.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-[var(--mf-surface-alt)] p-1 rounded-full border border-[var(--mf-border)] text-[11px] font-bold">
                {["simple", "advanced"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLayoutStyle(mode)}
                    className={`px-3 py-1 rounded-full capitalize ${
                      modulePrefs.layoutStyle === mode
                        ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)]"
                        : "text-[var(--mf-text-muted)]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <button type="button" onClick={restoreDefaultWorlds} className="mf-btn-secondary text-[11px] px-3 py-1 rounded-full">
                Restore Defaults
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {orderedWorlds.map((w, idx) => {
              const enabled = modulePrefs.enabledWorlds[w.id];
              return (
                <div
                  key={w.id}
                  className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${
                    enabled ? "mf-surface-alt border-[var(--mf-accent)]/40" : "mf-card opacity-65"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[var(--mf-text)]">{w.name}</span>
                      <button
                        type="button"
                        disabled={w.core}
                        onClick={() => toggleWorldPref(w.id)}
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          enabled
                            ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                            : "mf-input"
                        }`}
                      >
                        {w.core ? "Core" : enabled ? "Shown" : "Hidden"}
                      </button>
                    </div>
                    <p className="text-[11px] text-[var(--mf-text-muted)] mt-1">{w.desc}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate(w.path)}
                      className="text-[11px] font-bold text-[var(--mf-accent)] text-left hover:underline"
                    >
                      Open →
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Move ${w.name} up`}
                        onClick={() => reorderWorld(w.id, "up")}
                        className="px-2 py-0.5 rounded border border-[var(--mf-border)] text-[10px] font-bold disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedWorlds.length - 1}
                        aria-label={`Move ${w.name} down`}
                        onClick={() => reorderWorld(w.id, "down")}
                        className="px-2 py-0.5 rounded border border-[var(--mf-border)] text-[10px] font-bold disabled:opacity-40"
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {modulePrefs.layoutStyle === "advanced" && (
          <FarmJournalTimeline
            scans={journalData.scans}
            waterLogs={journalData.waterLogs}
            harvests={journalData.harvests}
          />
        )}
        {modulePrefs.layoutStyle === "simple" && (
          <FarmJournalTimeline
            scans={journalData.scans.slice(0, 3)}
            waterLogs={journalData.waterLogs.slice(0, 3)}
            harvests={journalData.harvests.slice(0, 2)}
          />
        )}

        {/* Notification Centre & Reminder Preferences */}
        <section className="mf-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">Notification Centre & Preferences</h2>
              <p className="text-[11px] text-[var(--mf-text-muted)]">Real field alerts and user-chosen reminder categories (no promotional spam)</p>
            </div>
            <SourceBadge kind="verified" label={`${activeAlerts.length} Active Alerts`} />
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { key: "cropCalendar", label: "Crop Calendar Reminders" },
              { key: "waterAlerts", label: "Soil Moisture Alerts" },
              { key: "enquiries", label: "Marketplace Enquiries" },
              { key: "security", label: "Security Alerts" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={Boolean(notifPrefs[item.key])}
                onClick={() => toggleNotifPref(item.key)}
                className={`px-3 py-1.5 rounded-full font-bold border text-xs ${
                  notifPrefs[item.key]
                    ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                    : "mf-input"
                }`}
              >
                {notifPrefs[item.key] ? "✓ " : ""}{item.label}
              </button>
            ))}
          </div>

          {activeAlerts.length === 0 ? (
            <p className="text-xs text-[var(--mf-text-muted)] mf-surface-alt p-3">
              No active moisture or harvest alerts right now. Alerts appear here when recorded farm moisture drops below your threshold or a harvest is marked ready.
            </p>
          ) : (
            <div className="space-y-1.5">
              {activeAlerts.map((al) => (
                <button
                  key={al.id}
                  type="button"
                  onClick={() => navigate(al.path)}
                  className="w-full text-left mf-surface-alt p-3 text-xs font-semibold text-[var(--mf-text)] hover:border-[var(--mf-accent)]"
                >
                  {al.text} →
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
