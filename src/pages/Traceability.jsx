import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { SourceBadge } from "../components/common/ThemeStates.jsx";

const LOCAL_LOTS_KEY = "mf_harvest_lots";
const LOCAL_DEMANDS_KEY = "mf_buyer_demands";

export default function Traceability() {
  const navigate = useNavigate();
  const isAuth = Boolean(api.isConfigured() && localStorage.getItem("mf_token"));
  const [tab, setTab] = useState("passport"); // passport | demand
  const [lots, setLots] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_LOTS_KEY)) || []; } catch { return []; }
  });
  const [demands, setDemands] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_DEMANDS_KEY)) || []; } catch { return []; }
  });
  const [lookupCode, setLookupCode] = useState("");
  const [lookupResult, setLookupResult] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");

  const [lotForm, setLotForm] = useState({
    cropName: "Paddy",
    variety: "BPT 5204",
    quantityKg: "1000",
    originDistrict: "Guntur",
    storageMethod: "Dry ventilated sacks",
  });
  const [demandForm, setDemandForm] = useState({
    cropName: "Chilli",
    quantityKg: "2000",
    targetPricePerKg: "135",
    deliveryDistrict: "Guntur",
    neededByDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    qualityNotes: "Dry red Teja, moisture below 10%",
  });

  useEffect(() => {
    if (!api.isConfigured()) return;
    api.getDemands().then((r) => r?.demands && setDemands(r.demands)).catch(() => {});
    if (isAuth) {
      api.getMyLots().then((r) => r?.lots && setLots(r.lots)).catch(() => {});
    }
  }, [isAuth]);

  const handleCreateLot = async () => {
    setStatusMsg("");
    const qty = Number(lotForm.quantityKg);
    if (!lotForm.cropName.trim() || !lotForm.originDistrict.trim() || !Number.isFinite(qty) || qty <= 0) {
      return setStatusMsg("Enter crop name, origin district, and positive quantity.");
    }
    if (isAuth) {
      try {
        const res = await api.createLot({ ...lotForm, quantityKg: qty, harvestDate: new Date().toISOString() });
        setLots((prev) => [res.lot, ...prev]);
        return setStatusMsg(`Created verifiable lot ${res.lot.lotCode}`);
      } catch (err) {
        return setStatusMsg(err?.message || "Could not create lot on server.");
      }
    }
    const localLot = {
      _id: `local_${Date.now()}`,
      lotCode: `MF-LOCAL-${String(Date.now()).slice(-5)}`,
      ...lotForm,
      quantityKg: qty,
      harvestDate: new Date().toISOString(),
      events: [{ stage: "harvested", location: lotForm.originDistrict, notes: "Saved locally", recordedAt: new Date().toISOString() }],
    };
    const next = [localLot, ...lots];
    setLots(next);
    localStorage.setItem(LOCAL_LOTS_KEY, JSON.stringify(next));
    setStatusMsg(`Saved lot locally (${localLot.lotCode}). Sign in to publish server-wide.`);
  };

  const handleAddEvent = async (lot, stage) => {
    if (isAuth && /^[a-f0-9]{24}$/i.test(String(lot._id))) {
      try {
        const res = await api.addLotEvent(lot._id, { stage, location: lot.originDistrict, notes: `Updated to ${stage}` });
        setLots((prev) => prev.map((item) => (item._id === lot._id ? res.lot : item)));
        return;
      } catch (err) {
        return setStatusMsg(err?.message || "Could not update lot stage.");
      }
    }
    const next = lots.map((item) =>
      item._id === lot._id
        ? { ...item, events: [...(item.events || []), { stage, location: item.originDistrict, notes: `Updated to ${stage}`, recordedAt: new Date().toISOString() }] }
        : item
    );
    setLots(next);
    localStorage.setItem(LOCAL_LOTS_KEY, JSON.stringify(next));
  };

  const handleLookupLot = async () => {
    setStatusMsg("");
    setLookupResult(null);
    const code = lookupCode.trim().toUpperCase();
    if (!code) return;
    if (api.isConfigured()) {
      try {
        const res = await api.lookupLot(code);
        return setLookupResult(res);
      } catch (err) {
        const localMatch = lots.find((l) => l.lotCode === code);
        if (localMatch) return setLookupResult({ lot: localMatch, transparencyNotice: "Local device lot record." });
        return setStatusMsg(err?.message || "Lot code not found.");
      }
    }
    const localMatch = lots.find((l) => l.lotCode === code);
    if (localMatch) setLookupResult({ lot: localMatch, transparencyNotice: "Local device lot record." });
    else setStatusMsg("Lot code not found locally.");
  };

  const handleCreateDemand = async () => {
    setStatusMsg("");
    const qty = Number(demandForm.quantityKg);
    const price = Number(demandForm.targetPricePerKg);
    if (!demandForm.cropName.trim() || !Number.isFinite(qty) || qty < 10 || !Number.isFinite(price) || price <= 0) {
      return setStatusMsg("Enter crop, quantity (10+ kg), and target price/kg.");
    }
    if (isAuth) {
      try {
        const res = await api.createDemand({ ...demandForm, quantityKg: qty, targetPricePerKg: price });
        setDemands((prev) => [res.demand, ...prev]);
        return setStatusMsg("Buyer demand published.");
      } catch (err) {
        return setStatusMsg(err?.message || "Could not publish buyer demand.");
      }
    }
    const localDemand = { _id: `local_${Date.now()}`, ...demandForm, quantityKg: qty, targetPricePerKg: price, status: "open" };
    const next = [localDemand, ...demands];
    setDemands(next);
    localStorage.setItem(LOCAL_DEMANDS_KEY, JSON.stringify(next));
    setStatusMsg("Saved buyer demand locally.");
  };

  return (
    <div className="min-h-screen bg-[var(--mf-bg)] pb-24">
      <header style={{ backgroundColor: "var(--mf-header-bg)" }} className="sticky top-0 z-30 backdrop-blur-md border-b border-[var(--mf-border)]">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate("/")} className="mf-btn-secondary text-xs px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-display text-[var(--mf-text)]">Mana Product Journey & Buyer Board</h1>
              <p className="text-xs text-[var(--mf-text-muted)]">Origin-to-storage batch passports and open buyer requirements</p>
            </div>
          </div>
          <SourceBadge kind="farmer" label="User-Recorded Provenance" />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("passport")}
            className={`px-4 py-2 rounded-full text-xs font-bold border ${tab === "passport" ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]" : "mf-input"}`}
          >
            Product Journey (Crop Passport)
          </button>
          <button
            type="button"
            onClick={() => setTab("demand")}
            className={`px-4 py-2 rounded-full text-xs font-bold border ${tab === "demand" ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]" : "mf-input"}`}
          >
            Buyer Demand Board ({demands.length})
          </button>
        </div>

        {statusMsg && (
          <p className="text-xs font-semibold text-[var(--mf-accent)] mf-surface-alt px-3.5 py-2.5">{statusMsg}</p>
        )}

        {tab === "passport" ? (
          <div className="space-y-4">
            <section className="mf-card p-4 space-y-3">
              <h2 className="text-sm font-extrabold text-[var(--mf-text)]">Verify a Batch Passport Code</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Lot Code (e.g. MF-261225-A1B2C3)"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  className="flex-1 mf-input rounded-xl px-3 py-2 text-xs"
                />
                <button type="button" onClick={handleLookupLot} className="mf-btn-primary px-4 py-2 rounded-xl text-xs">
                  Verify Lot
                </button>
              </div>
              {lookupResult?.lot && (
                <div className="mf-surface-alt p-3.5 space-y-1.5 text-xs">
                  <p className="font-extrabold text-[var(--mf-text)]">
                    {lookupResult.lot.lotCode} · {lookupResult.lot.cropName} ({lookupResult.lot.quantityKg} kg)
                  </p>
                  <p className="text-[var(--mf-text-muted)]">
                    Origin: {lookupResult.lot.originDistrict} · Storage: {lookupResult.lot.storageMethod}
                  </p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-200">{lookupResult.transparencyNotice}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(lookupResult.lot.events || []).map((ev, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-full bg-[var(--mf-surface)] border border-[var(--mf-border)] text-[10px] font-bold">
                        {ev.stage} · {new Date(ev.recordedAt).toLocaleDateString("en-IN")}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="mf-card p-4 space-y-3">
              <h2 className="text-sm font-extrabold text-[var(--mf-text)]">Register New Harvest Batch Passport</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <input type="text" placeholder="Crop" value={lotForm.cropName} onChange={(e) => setLotForm({ ...lotForm, cropName: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
                <input type="text" placeholder="Variety" value={lotForm.variety} onChange={(e) => setLotForm({ ...lotForm, variety: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
                <input type="number" placeholder="Quantity (kg)" value={lotForm.quantityKg} onChange={(e) => setLotForm({ ...lotForm, quantityKg: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
                <input type="text" placeholder="Origin District" value={lotForm.originDistrict} onChange={(e) => setLotForm({ ...lotForm, originDistrict: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
                <input type="text" placeholder="Storage Method" value={lotForm.storageMethod} onChange={(e) => setLotForm({ ...lotForm, storageMethod: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
                <button type="button" onClick={handleCreateLot} className="mf-btn-primary rounded-xl px-4 py-2 text-xs">
                  Create Passport Lot
                </button>
              </div>

              <div className="space-y-2 pt-2">
                {lots.map((lot) => (
                  <div key={lot._id} className="mf-surface-alt p-3.5 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-[var(--mf-text)]">{lot.lotCode} · {lot.cropName} ({lot.variety || "Standard"})</p>
                        <p className="text-[11px] text-[var(--mf-text-muted)]">{lot.quantityKg} kg · {lot.originDistrict} · {lot.storageMethod}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {["graded", "stored", "dispatched"].map((st) => (
                          <button key={st} type="button" onClick={() => handleAddEvent(lot, st)} className="mf-btn-secondary text-[10px] px-2.5 py-1 rounded-lg capitalize">
                            + {st}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(lot.events || []).map((ev, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-full bg-[var(--mf-surface)] border border-[var(--mf-border)] text-[10px] font-semibold">
                          {ev.stage} ({new Date(ev.recordedAt).toLocaleDateString("en-IN")})
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <section className="mf-card p-4 space-y-4">
            <h2 className="text-sm font-extrabold text-[var(--mf-text)]">Publish Buyer Crop Requirement</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <input type="text" placeholder="Crop Needed" value={demandForm.cropName} onChange={(e) => setDemandForm({ ...demandForm, cropName: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
              <input type="number" placeholder="Quantity (kg)" value={demandForm.quantityKg} onChange={(e) => setDemandForm({ ...demandForm, quantityKg: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
              <input type="number" placeholder="Target ₹/kg" value={demandForm.targetPricePerKg} onChange={(e) => setDemandForm({ ...demandForm, targetPricePerKg: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
              <input type="text" placeholder="Delivery District" value={demandForm.deliveryDistrict} onChange={(e) => setDemandForm({ ...demandForm, deliveryDistrict: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
              <input type="date" value={demandForm.neededByDate} onChange={(e) => setDemandForm({ ...demandForm, neededByDate: e.target.value })} className="mf-input rounded-xl px-3 py-2" />
              <button type="button" onClick={handleCreateDemand} className="mf-btn-primary rounded-xl px-4 py-2 text-xs">
                Post Buyer Requirement
              </button>
            </div>
            <input
              type="text"
              placeholder="Quality & grading specifications"
              value={demandForm.qualityNotes}
              onChange={(e) => setDemandForm({ ...demandForm, qualityNotes: e.target.value })}
              className="w-full mf-input rounded-xl px-3 py-2 text-xs"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {demands.map((d) => (
                <div key={d._id} className="mf-surface-alt p-3.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[var(--mf-text)]">{d.cropName} · {d.quantityKg} kg</span>
                    <span className="font-extrabold text-[var(--mf-accent)]">₹{d.targetPricePerKg}/kg</span>
                  </div>
                  <p className="text-[var(--mf-text-muted)]">Delivery: {d.deliveryDistrict} · By {new Date(d.neededByDate).toLocaleDateString("en-IN")}</p>
                  {d.qualityNotes && <p className="text-[11px] text-[var(--mf-text-muted)]">{d.qualityNotes}</p>}
                  <button type="button" onClick={() => navigate("/profit")} className="text-[11px] font-bold text-[var(--mf-accent)] pt-1">
                    Compare Net Profit →
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
