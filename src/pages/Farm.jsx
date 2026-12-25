import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { getSavedLocation } from "../data/locations.js";
import WaterIoTPanel from "../features/farms/WaterIoTPanel.jsx";

const FARM_HERO_IMG = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=280&fit=crop&q=80";

const CROP_TEMPLATES = {
  Paddy: [
    { day: 0, task: "Land preparation & puddling", done: false },
    { day: 7, task: "Nursery seed sowing", done: false },
    { day: 21, task: "Transplanting seedlings", done: false },
    { day: 30, task: "First dose of fertilizer (urea + DAP)", done: false },
    { day: 45, task: "Weed management (manual / herbicide)", done: false },
    { day: 60, task: "Second dose fertilizer (potash)", done: false },
    { day: 75, task: "Spray for leaf folder / stem borer", done: false },
    { day: 90, task: "Water drainage 10 days before harvest", done: false },
    { day: 110, task: "Harvesting", done: false },
  ],
  Cotton: [
    { day: 0, task: "Land preparation & bed formation", done: false },
    { day: 7, task: "Seed sowing (Bt cotton)", done: false },
    { day: 20, task: "Thinning to maintain plant population", done: false },
    { day: 30, task: "First dose fertilizer (NPK)", done: false },
    { day: 45, task: "Spray neem oil for sucking pests", done: false },
    { day: 60, task: "Pheromone trap installation", done: false },
    { day: 75, task: "Top-dress urea at squaring", done: false },
    { day: 90, task: "Monitor for bollworm infestation", done: false },
    { day: 150, task: "First picking", done: false },
  ],
  Chilli: [
    { day: 0, task: "Nursery preparation (raised beds)", done: false },
    { day: 30, task: "Transplanting seedlings", done: false },
    { day: 45, task: "First drip fertigation (N:P:K 20:20:0)", done: false },
    { day: 60, task: "Spray for thrips / mites", done: false },
    { day: 75, task: "Second fertigation (K boost)", done: false },
    { day: 90, task: "Monitor for viral diseases", done: false },
    { day: 120, task: "First harvest (green chilli)", done: false },
    { day: 150, task: "Red chilli picking begins", done: false },
  ],
  Maize: [
    { day: 0, task: "Seed treatment & sowing", done: false },
    { day: 15, task: "Thinning & gap filling", done: false },
    { day: 25, task: "First top-dress nitrogen (urea)", done: false },
    { day: 40, task: "Earthing up", done: false },
    { day: 50, task: "Second top-dress at knee-high stage", done: false },
    { day: 65, task: "Spray for fall armyworm (if needed)", done: false },
    { day: 90, task: "Check grain fill & moisture", done: false },
    { day: 110, task: "Harvest when husk turns straw colour", done: false },
  ],
  Groundnut: [
    { day: 0, task: "Seed treatment (Trichoderma + Rhizobium)", done: false },
    { day: 7, task: "Sowing (broadcast or line sowing)", done: false },
    { day: 20, task: "Earthing up around plants", done: false },
    { day: 35, task: "Apply gypsum at pegging (200 kg/ha)", done: false },
    { day: 50, task: "Spray for leaf spot disease", done: false },
    { day: 70, task: "Monitor for soil insects", done: false },
    { day: 100, task: "Harvest when leaves yellow", done: false },
    { day: 110, task: "Windrow and dry pods before storage", done: false },
  ],
};

const CROPS = Object.keys(CROP_TEMPLATES);
const SOIL_TYPES = ["loamy", "clay", "black", "sandy", "alluvial", "other"];
const WATER_SOURCES = ["borewell", "canal", "well", "river", "rainfed"];

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getFutureDate(days = 90) {
  return new Date(Date.now() + days * 86400000).toISOString().split("T")[0];
}

function buildTasks(crop, sowDate) {
  const list = CROP_TEMPLATES[crop] || CROP_TEMPLATES.Paddy;
  const baseMs = new Date(sowDate || getToday()).getTime();
  return list.map((t, i) => ({
    ...t,
    id: i,
    done: false,
    dueDate: new Date(baseMs + t.day * 86400000).toLocaleDateString("en-IN"),
  }));
}

export default function Farm() {
  const navigate = useNavigate();
  const [plots, setPlots] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_plots")) || []; } catch { return []; }
  });
  const [harvests, setHarvests] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_harvests")) || []; } catch { return []; }
  });
  const [cloudSynced, setCloudSynced] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addingHarvest, setAddingHarvest] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [newPlot, setNewPlot] = useState({
    name: "",
    crop: "Paddy",
    area: "",
    district: "Guntur",
    soilType: "loamy",
    waterSource: "borewell",
    sowDate: getToday(),
  });
  const [newHarvest, setNewHarvest] = useState({
    cropName: "Paddy",
    sowingDate: getToday(),
    expectedHarvestDate: getFutureDate(105),
    estimatedQuantityKg: "1500",
  });
  const [selected, setSelected] = useState(null);
  const [liveWeather, setLiveWeather] = useState(null);
  const [simMethod, setSimMethod] = useState("drip"); // drip | flood | rainfed
  const [simOpen, setSimOpen] = useState(false);
  const [expenses, setExpenses] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_farm_expenses")) || []; } catch { return []; }
  });
  const [expForm, setExpForm] = useState({ item: "", amount: "", note: "" });
  const activeLoc = getSavedLocation();

  useEffect(() => {
    const lat = activeLoc.lat || 16.3067;
    const lon = activeLoc.lon || 80.4365;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.current && setLiveWeather(d.current))
      .catch(() => {});
  }, [activeLoc.lat, activeLoc.lon]);

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3000);
  };

  useEffect(() => {
    if (!api.isConfigured() || !localStorage.getItem("mf_token")) return;
    let active = true;
    Promise.all([api.getFarms(), api.getHarvests()])
      .then(([farmsRes, harvestsRes]) => {
        if (!active) return;
        const remoteFarms = (farmsRes?.farms || []).map((f) => {
          const existing = plots.find((p) => p.id === f._id);
          const crop = f.crops?.[0]?.cropName || existing?.crop || "Paddy";
          return {
            id: f._id,
            name: f.name,
            crop,
            area: f.landSizeAcres || "",
            district: f.location?.district || "",
            soilType: f.soilType || "loamy",
            waterSource: f.waterSource || "rainfed",
            sowDate: existing?.sowDate || f.createdAt || getToday(),
            tasks: existing?.tasks || buildTasks(crop, f.createdAt),
            fromCloud: true,
          };
        });
        if (remoteFarms.length > 0) {
          setPlots(remoteFarms);
          localStorage.setItem("mf_plots", JSON.stringify(remoteFarms));
        }
        if (Array.isArray(harvestsRes?.harvests)) {
          setHarvests(harvestsRes.harvests);
          localStorage.setItem("mf_harvests", JSON.stringify(harvestsRes.harvests));
        }
        setCloudSynced(true);
      })
      .catch(() => {});
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const savePlots = (p) => {
    setPlots(p);
    localStorage.setItem("mf_plots", JSON.stringify(p));
  };

  const saveHarvests = (h) => {
    setHarvests(h);
    localStorage.setItem("mf_harvests", JSON.stringify(h));
  };

  const addPlot = async () => {
    if (!newPlot.name.trim()) return notify("Enter a farm or plot name");
    const tasks = buildTasks(newPlot.crop, newPlot.sowDate);
    let createdId = Date.now();
    let isCloud = false;

    if (api.isConfigured() && localStorage.getItem("mf_token")) {
      try {
        const res = await api.createFarm({
          name: newPlot.name.trim(),
          landSizeAcres: Number(newPlot.area) || 0,
          soilType: newPlot.soilType,
          waterSource: newPlot.waterSource,
          location: { type: "Point", coordinates: [80.4365, 16.3067], district: newPlot.district.trim() },
        });
        createdId = res.farm._id;
        isCloud = true;
      } catch (err) {
        return notify(err?.message || "Could not save farm to server");
      }
    }

    const plot = { id: createdId, ...newPlot, tasks, fromCloud: isCloud };
    savePlots([plot, ...plots]);
    setAdding(false);
    setSelected(plot.id);
    setNewPlot({ ...newPlot, name: "", area: "", sowDate: getToday() });
    notify(isCloud ? "Farm saved to your MongoDB account." : "Farm added to local schedule.");
  };

  const toggleTask = (plotId, taskId) => {
    const next = plots.map((p) =>
      p.id === plotId
        ? { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
        : p
    );
    savePlots(next);
  };

  const deletePlot = async (plotId) => {
    const target = plots.find((p) => p.id === plotId);
    if (target?.fromCloud && api.isConfigured() && localStorage.getItem("mf_token")) {
      try {
        await api.deleteFarm(plotId);
      } catch (err) {
        return notify(err?.message || "Unable to remove farm from server");
      }
    }
    savePlots(plots.filter((p) => p.id !== plotId));
    if (selected === plotId) setSelected(null);
  };

  const addHarvestPlan = async (farmId) => {
    const qty = Number(newHarvest.estimatedQuantityKg);
    if (!newHarvest.cropName.trim() || !Number.isFinite(qty) || qty < 0) {
      return notify("Enter valid crop name and estimated kg quantity");
    }
    if (new Date(newHarvest.expectedHarvestDate) <= new Date(newHarvest.sowingDate)) {
      return notify("Expected harvest date must be after sowing date");
    }

    if (api.isConfigured() && localStorage.getItem("mf_token") && typeof farmId === "string") {
      try {
        const res = await api.createHarvest({
          farm: farmId,
          cropName: newHarvest.cropName.trim(),
          sowingDate: newHarvest.sowingDate,
          expectedHarvestDate: newHarvest.expectedHarvestDate,
          estimatedQuantityKg: qty,
        });
        saveHarvests([res.harvest, ...harvests]);
        setAddingHarvest(false);
        return notify("Harvest plan saved to cloud.");
      } catch (err) {
        return notify(err?.message || "Could not create harvest record");
      }
    }

    saveHarvests([
      {
        _id: `local-${Date.now()}`,
        farm: { _id: farmId, name: plots.find((p) => p.id === farmId)?.name || "Farm" },
        cropName: newHarvest.cropName.trim(),
        sowingDate: newHarvest.sowingDate,
        expectedHarvestDate: newHarvest.expectedHarvestDate,
        estimatedQuantityKg: qty,
        status: "planned",
      },
      ...harvests,
    ]);
    setAddingHarvest(false);
    notify("Harvest batch planned locally.");
  };

  const advanceHarvestStatus = async (h) => {
    const order = ["planned", "growing", "ready", "harvested"];
    const nextStatus = order[Math.min(order.length - 1, order.indexOf(h.status) + 1)];
    if (api.isConfigured() && localStorage.getItem("mf_token") && !String(h._id).startsWith("local-")) {
      try {
        const res = await api.updateHarvest(h._id, { status: nextStatus });
        saveHarvests(harvests.map((x) => (x._id === h._id ? res.harvest : x)));
        return;
      } catch {
        // Fallback update error notification
      }
    }
    saveHarvests(harvests.map((x) => (x._id === h._id ? { ...x, status: nextStatus } : x)));
  };

  const selectedPlot = plots.find((p) => p.id === selected);
  const plotHarvests = harvests.filter((h) => (h.farm?._id || h.farm) === selectedPlot?.id);
  const doneTasks = selectedPlot?.tasks.filter((t) => t.done).length || 0;
  const totalTasks = selectedPlot?.tasks.length || 0;
  const pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // Overall real task progress across all saved plots (AgriVision-inspired gauge)
  const allDone = plots.reduce((acc, p) => acc + (p.tasks || []).filter((t) => t.done).length, 0);
  const allTotal = plots.reduce((acc, p) => acc + (p.tasks || []).length, 0);
  const totalAcres = plots.reduce((acc, p) => acc + (Number(p.area) || 0), 0);
  const overallPct = allTotal ? Math.round((allDone / allTotal) * 100) : 0;
  const gaugeArcLength = 157; // Half-circle circumference for r=50
  const gaugeOffset = gaugeArcLength - (gaugeArcLength * overallPct) / 100;

  // Real beginner-to-seller journey milestones derived strictly from saved progress
  const academyDoneCount = (() => {
    try { return Object.keys(JSON.parse(localStorage.getItem("mf_academy_progress")) || {}).length; } catch { return 0; }
  })();
  const hasMarketActivity = (() => {
    try {
      const savedListings = JSON.parse(localStorage.getItem("mf_listings")) || [];
      const customListings = savedListings.some((item) => item && item.id > 1000000);
      const orders = JSON.parse(localStorage.getItem("mf_orders")) || [];
      return customListings || orders.length > 0;
    } catch {
      return false;
    }
  })();

  const journeySteps = [
    { label: "Learn", done: academyDoneCount > 0, path: "/academy", hint: `${academyDoneCount}/6 lessons` },
    { label: "Plan Plot", done: plots.length > 0, path: "/start", hint: `${plots.length} plot(s)` },
    { label: "Tasks", done: allDone > 0, path: "/farm", hint: `${allDone} done` },
    { label: "Harvest", done: harvests.length > 0, path: "/farm", hint: `${harvests.length} logged` },
    { label: "Sell", done: hasMarketActivity, path: "/sell", hint: hasMarketActivity ? "Active" : "List lot" },
  ];

  // Farming Risk Monitor based on live Open-Meteo thresholds (no invented scores)
  const riskAlerts = [];
  if (liveWeather) {
    if (liveWeather.wind_speed_10m >= 18) {
      riskAlerts.push({ level: "warn", title: `Spray Drift Risk (${liveWeather.wind_speed_10m} km/h wind)`, text: "Pause foliar pesticide spraying until winds settle below 15 km/h." });
    }
    if ((liveWeather.rain || 0) >= 10) {
      riskAlerts.push({ level: "warn", title: `Waterlogging Risk (${liveWeather.rain} mm rain)`, text: "Clear bund drainage channels and delay nitrogen top-dressing." });
    }
    if (liveWeather.relative_humidity_2m >= 80) {
      riskAlerts.push({ level: "info", title: `High Humidity (${liveWeather.relative_humidity_2m}%)`, text: "Inspect lower leaves for early blast, spot, or mildew; avoid crowding." });
    }
    if (liveWeather.temperature_2m >= 38) {
      riskAlerts.push({ level: "warn", title: `Heat Stress (${liveWeather.temperature_2m}°C)`, text: "Irrigate early morning/evening and retain field mulch." });
    }
  }

  const sendHarvestToSell = (cropName, qty, farmName) => {
    navigate("/sell", {
      state: {
        prefill: {
          title: `${cropName} — Direct Farm Lot`,
          stock: String(qty || 100),
          description: `Harvested from ${farmName || "my farm"}. Listed directly for buyers.`,
        },
      },
    });
  };

  const addPlotExpense = (farmId) => {
    const amount = Number(expForm.amount);
    if (!expForm.item.trim() || !Number.isFinite(amount) || amount <= 0) {
      return notify("Enter expense item and positive amount (₹)");
    }
    const next = [
      {
        id: Date.now(),
        farmId,
        item: expForm.item.trim(),
        amount,
        note: expForm.note.trim(),
        date: new Date().toLocaleDateString("en-IN"),
      },
      ...expenses,
    ];
    setExpenses(next);
    localStorage.setItem("mf_farm_expenses", JSON.stringify(next));
    setExpForm({ item: "", amount: "", note: "" });
    notify("Expense recorded in Farm Journal.");
  };

  const plotExpenses = expenses.filter((e) => e.farmId === selectedPlot?.id);
  const plotExpenseTotal = plotExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);

  const exportFarmSnapshot = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      location: activeLoc,
      plots,
      harvests,
      expenses,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mana-farm-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Offline farm backup exported (.json)");
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <div className="bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E] sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] px-2.5 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-display text-[#1E3D26] dark:text-white leading-tight">My Multiple Farms</h1>
              <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">
                {plots.length} farm{plots.length !== 1 ? "s" : ""} · {cloudSynced ? "Cloud Synced" : "Local Mode"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportFarmSnapshot}
              className="hidden sm:inline-block bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] text-[#1E3D26] dark:text-[#86EFAC] text-xs font-bold px-3 py-2 rounded-xl"
            >
              Offline Backup
            </button>
            <button
              onClick={() => navigate("/start")}
              className="hidden sm:inline-block bg-[#FFF8E6] border border-[#EED9A1] text-[#72551B] text-xs font-bold px-3 py-2 rounded-xl"
            >
              Wizard
            </button>
            <button
              onClick={() => setAdding(true)}
              className="bg-[#1E3D26] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl active:scale-95 transition-transform"
            >
              + Add Farm
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* Subtle Farmland Header Strip */}
        <div className="relative rounded-3xl overflow-hidden shadow-card">
          <img src={FARM_HERO_IMG} alt="Indian agricultural fields" className="w-full h-28 object-cover" />
          <div className="absolute inset-0 bg-[#1E3D26]/78 flex items-center justify-between px-5 text-white">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#E9B94E]">
                Mana Farm OS · {activeLoc.district}
              </p>
              <h2 className="text-lg md:text-xl font-display mt-0.5">
                Track every plot from sowing to direct sale
              </h2>
            </div>
            <button onClick={() => navigate("/ai")} className="bg-[#E9B94E] text-[#142318] text-xs font-extrabold px-3.5 py-2 rounded-full flex-shrink-0">
              Ask Mentor
            </button>
          </div>
        </div>

        {/* Mana Farming Journey Tracker */}
        <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 shadow-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1E3D26] dark:text-[#E9B94E]">
              Mana Farming Journey Tracker
            </p>
            <span className="text-[11px] font-bold text-[#5B6B61] dark:text-[#9CA3AF]">
              {journeySteps.filter((s) => s.done).length} / {journeySteps.length} stages active
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {journeySteps.map((st, idx) => (
              <button
                key={st.label}
                onClick={() => navigate(st.path)}
                className={`rounded-2xl p-2 text-center border transition-colors ${
                  st.done
                    ? "bg-[#E9F5EC] border-[#86EFAC] text-[#15803D]"
                    : "bg-[#FAF8F2] dark:bg-[#141A16] border-[#E5E0D4] dark:border-[#2A362E] text-[#5B6B61]"
                }`}
              >
                <span className="text-[10px] font-extrabold block">{st.done ? "✓" : idx + 1}</span>
                <span className="text-[11px] font-bold block mt-0.5 truncate">{st.label}</span>
                <span className="text-[9px] block truncate opacity-80">{st.hint}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Weather & Crop Risk Monitor */}
        <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 shadow-card space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1E3D26] dark:text-[#E9B94E]">
              Farming Risk Monitor ({activeLoc.district})
            </p>
            <button onClick={() => navigate("/weather")} className="text-[11px] font-bold text-[#15803D] dark:text-[#86EFAC] underline">
              Full Forecast →
            </button>
          </div>
          {!liveWeather ? (
            <p className="text-xs text-[#5B6B61] dark:text-[#9CA3AF]">
              Checking live Open-Meteo conditions for {activeLoc.district}…
            </p>
          ) : riskAlerts.length === 0 ? (
            <div className="bg-[#E9F5EC] border border-[#BBF7D0] rounded-2xl p-3 text-xs text-[#15803D]">
              <strong>Calm Conditions ({Math.round(liveWeather.temperature_2m)}°C · {liveWeather.wind_speed_10m} km/h wind):</strong> No severe spray-drift, rain-runoff, or heat stress flags right now. Check Agmarknet before fixing selling prices.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {riskAlerts.map((r) => (
                <div key={r.title} className="bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-3 text-xs text-[#72551B]">
                  <p className="font-extrabold">⚠️ {r.title}</p>
                  <p className="mt-0.5 text-[11px]">{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Digital Farm Twin · What-If Lab & Hardware Telemetry Status */}
        <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 shadow-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1E3D26] dark:text-[#E9B94E]">
                Digital Farm Twin · What-If Scenario Lab & Sensor Status
              </p>
              <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">
                Educational assumptions only (no IoT/ESP32 hardware telemetry connected yet)
              </p>
            </div>
            <button
              onClick={() => setSimOpen((s) => !s)}
              className="text-xs font-bold bg-[#F2F5F0] dark:bg-[#232F27] text-[#1E3D26] dark:text-[#86EFAC] px-3 py-1.5 rounded-xl"
            >
              {simOpen ? "Hide Lab" : "Open Lab"}
            </button>
          </div>

          {simOpen && (
            <div className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-2xl p-3.5 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#5B6B61]">Irrigation Assumption:</span>
                {[
                  { id: "drip", label: "Drip Irrigation" },
                  { id: "flood", label: "Canal / Furrow" },
                  { id: "rainfed", label: "Rainfed Only" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSimMethod(opt.id)}
                    className={`px-3 py-1 rounded-full font-bold border ${
                      simMethod === opt.id
                        ? "bg-[#1E3D26] text-white border-[#1E3D26]"
                        : "bg-white dark:bg-[#1C241F] border-[#DDD7C8] dark:border-[#2A362E]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[#334139] dark:text-[#D1D5DB]">
                {simMethod === "drip"
                  ? "Drip / fertigation reduces evaporation in horticultural crops (chilli, vegetables), though upfront lateral pipes add capital cost (check PMKSY micro-irrigation subsidy)."
                  : simMethod === "flood"
                    ? "Canal / furrow irrigation supports paddy well, but watch open drainage during heavy rainfall so roots do not waterlog."
                    : "Rainfed cultivation keeps pumping costs near zero, making short-duration pulses or groundnut safer than high-water paddy."}
              </p>
              <div className="flex items-center justify-between text-[11px] text-[#72551B] bg-[#FFF8E6] border border-[#EED9A1] rounded-xl px-3 py-2">
                <span>📡 IoT / Soil Moisture Sensors: Disconnected (manual field notes active)</span>
                <button onClick={() => navigate("/profit")} className="font-bold underline text-[#1E3D26]">
                  Profit Compare →
                </button>
              </div>
            </div>
          )}
        </section>

        {plots.length > 0 && (
          <section className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-3xl p-4 md:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center shadow-card">
            <div className="flex flex-col items-center justify-center">
              <svg viewBox="0 0 120 70" className="w-36 h-20" aria-label={`Season task progress ${overallPct}%`}>
                <path d="M 10 60 A 50 50 0 0 1 110 60" fill="none" stroke="#E5E0D4" strokeWidth="10" strokeLinecap="round" />
                <path
                  d="M 10 60 A 50 50 0 0 1 110 60"
                  fill="none"
                  stroke="#1E3D26"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={gaugeArcLength}
                  strokeDashoffset={gaugeOffset}
                />
                <text x="60" y="54" textAnchor="middle" className="fill-[#1E3D26] dark:fill-white font-extrabold text-[18px]">
                  {overallPct}%
                </text>
              </svg>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5B6B61] dark:text-[#9CA3AF]">
                Season Task Progress
              </p>
            </div>

            <div className="sm:col-span-2 grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-2xl p-3">
                <p className="text-[10px] font-bold text-[#5B6B61] uppercase">Plots</p>
                <p className="text-lg font-extrabold text-[#1E3D26] dark:text-white mt-0.5">{plots.length}</p>
              </div>
              <div className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-2xl p-3">
                <p className="text-[10px] font-bold text-[#5B6B61] uppercase">Area</p>
                <p className="text-lg font-extrabold text-[#1E3D26] dark:text-white mt-0.5">{totalAcres.toFixed(1)} ac</p>
              </div>
              <div className="bg-[#FAF8F2] dark:bg-[#141A16] border border-[#EDE7DA] dark:border-[#2A362E] rounded-2xl p-3">
                <p className="text-[10px] font-bold text-[#5B6B61] uppercase">Tasks</p>
                <p className="text-lg font-extrabold text-[#1E3D26] dark:text-white mt-0.5">{allDone}/{allTotal}</p>
              </div>
            </div>
          </section>
        )}
        {statusMsg && (
          <div className="bg-[#ECF5EE] border border-[#86EFAC] text-[#15803D] text-xs font-bold px-4 py-2.5 rounded-xl">
            {statusMsg}
          </div>
        )}

        {adding && (
          <div className="bg-white dark:bg-[#212422] border border-[#E6DFD1] dark:border-[#2F3531] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#1C241B] dark:text-white text-sm">Add New Farm / Plot</h2>
              <button onClick={() => setAdding(false)} className="text-[#9CA3AF] text-xl">✕</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5C665A] block mb-1">Farm Name (పొలం పేరు)</label>
                <input
                  type="text"
                  placeholder="e.g. North Canal Field"
                  value={newPlot.name}
                  onChange={(e) => setNewPlot((n) => ({ ...n, name: e.target.value }))}
                  className="w-full bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] dark:border-[#2F3531] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5C665A] block mb-1">Land Size (Acres)</label>
                <input
                  type="number"
                  placeholder="e.g. 3.5"
                  value={newPlot.area}
                  onChange={(e) => setNewPlot((n) => ({ ...n, area: e.target.value }))}
                  className="w-full bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] dark:border-[#2F3531] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5C665A] block mb-1">Soil Type</label>
                <select
                  value={newPlot.soilType}
                  onChange={(e) => setNewPlot((n) => ({ ...n, soilType: e.target.value }))}
                  className="w-full bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] dark:border-[#2F3531] rounded-xl px-3 py-2.5 text-xs outline-none"
                >
                  {SOIL_TYPES.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5C665A] block mb-1">Water Source</label>
                <select
                  value={newPlot.waterSource}
                  onChange={(e) => setNewPlot((n) => ({ ...n, waterSource: e.target.value }))}
                  className="w-full bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] dark:border-[#2F3531] rounded-xl px-3 py-2.5 text-xs outline-none"
                >
                  {WATER_SOURCES.map((w) => <option key={w} value={w}>{w.toUpperCase()}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#5C665A] block mb-1">Primary Crop</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {CROPS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewPlot((n) => ({ ...n, crop: c }))}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      newPlot.crop === c ? "bg-[#15803D] text-white border-[#15803D]" : "bg-[#F9F5EE] dark:bg-[#181818] text-[#5C665A] border-[#E6DFD1]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#5C665A] block mb-1">Sowing Date</label>
              <input
                type="date"
                value={newPlot.sowDate}
                onChange={(e) => setNewPlot((n) => ({ ...n, sowDate: e.target.value }))}
                className="w-full bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] dark:border-[#2F3531] rounded-xl px-3 py-2.5 text-sm outline-none"
              />
            </div>
            <button onClick={addPlot} className="w-full bg-[#15803D] text-white font-bold py-3 rounded-xl text-sm">
              Save Farm & Generate Activity Calendar
            </button>
          </div>
        )}

        {plots.length === 0 && !adding && (
          <div className="text-center py-14 bg-white dark:bg-[#212422] border border-[#E6DFD1] dark:border-[#2F3531] rounded-2xl p-6">
            <div className="text-5xl mb-3">🌱</div>
            <p className="font-bold text-[#1C241B] dark:text-white text-sm">No farms added yet</p>
            <p className="text-xs text-[#5C665A] dark:text-[#9CA3AF] mt-1">
              Add multiple farms (Paddy, Chilli, Cotton, Maize) to track tasks and plan harvests for sale.
            </p>
            <button onClick={() => setAdding(true)} className="mt-4 bg-[#15803D] text-white text-sm font-bold px-6 py-2.5 rounded-xl">
              + Add Your First Farm
            </button>
          </div>
        )}

        {plots.length > 0 && (
          <div className="space-y-2.5">
            {plots.map((p) => {
              const done = p.tasks.filter((t) => t.done).length;
              const pctDone = p.tasks.length ? Math.round((done / p.tasks.length) * 100) : 0;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelected(selected === p.id ? null : p.id)}
                  className={`w-full bg-white dark:bg-[#212422] border rounded-2xl p-4 text-left transition-all ${
                    selected === p.id ? "border-[#15803D]" : "border-[#E6DFD1] dark:border-[#2F3531]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#1C241B] dark:text-white text-sm">{p.name}</span>
                      <span className="text-[10px] bg-[#ECF5EE] text-[#15803D] font-bold px-2 py-0.5 rounded-lg">{p.crop}</span>
                      {p.soilType && <span className="text-[10px] text-[#6B7280] uppercase">{p.soilType} · {p.waterSource}</span>}
                    </div>
                    <span className="text-xs font-bold text-[#15803D]">{pctDone}%</span>
                  </div>
                  <div className="h-1.5 bg-[#F3EDE0] rounded-full overflow-hidden">
                    <div className="h-full bg-[#15803D] rounded-full transition-all" style={{ width: `${pctDone}%` }} />
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-[#9CA3AF]">
                      {p.area ? `${p.area} acres` : "Size unset"} {p.district ? `· ${p.district}` : ""}
                    </span>
                    <span className="text-[10px] text-[#9CA3AF]">{done}/{p.tasks.length} tasks</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {selectedPlot && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#212422] border border-[#E6DFD1] dark:border-[#2F3531] rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#F3EDE0] dark:border-[#2F3531] flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-[#1C241B] dark:text-white text-sm">{selectedPlot.name} · Tasks & Harvest</h2>
                  <p className="text-[10px] text-[#9CA3AF]">{doneTasks}/{totalTasks} tasks complete ({pct}%)</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => sendHarvestToSell(selectedPlot.crop, 100, selectedPlot.name)}
                    className="text-xs font-bold bg-[#1E3D26] text-white px-2.5 py-1.5 rounded-xl"
                  >
                    Sell Harvest →
                  </button>
                  <button
                    onClick={() => deletePlot(selectedPlot.id)}
                    className="text-xs text-[#DC2626] font-semibold bg-[#FEF2F2] border border-[#FECACA] px-2.5 py-1.5 rounded-xl"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Harvest Batches for selected farm */}
              <div className="p-4 bg-[#F6FAF6] dark:bg-[#181818] border-b border-[#E6DFD1] dark:border-[#2F3531] space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-[#15803D] uppercase tracking-wider">Planned Harvest Batches</p>
                  <button onClick={() => setAddingHarvest(!addingHarvest)} className="text-xs font-bold text-[#15803D]">
                    {addingHarvest ? "Cancel" : "+ Plan Harvest"}
                  </button>
                </div>

                {addingHarvest && (
                  <div className="bg-white dark:bg-[#212422] border border-[#DCE6DE] rounded-xl p-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Crop Name"
                        value={newHarvest.cropName}
                        onChange={(e) => setNewHarvest({ ...newHarvest, cropName: e.target.value })}
                        className="bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] rounded-lg px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Est. Yield (kg)"
                        value={newHarvest.estimatedQuantityKg}
                        onChange={(e) => setNewHarvest({ ...newHarvest, estimatedQuantityKg: e.target.value })}
                        className="bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] rounded-lg px-2.5 py-2 text-xs"
                      />
                      <input
                        type="date"
                        value={newHarvest.sowingDate}
                        onChange={(e) => setNewHarvest({ ...newHarvest, sowingDate: e.target.value })}
                        className="bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] rounded-lg px-2.5 py-2 text-xs"
                      />
                      <input
                        type="date"
                        value={newHarvest.expectedHarvestDate}
                        onChange={(e) => setNewHarvest({ ...newHarvest, expectedHarvestDate: e.target.value })}
                        className="bg-[#F9F5EE] dark:bg-[#181818] border border-[#E6DFD1] rounded-lg px-2.5 py-2 text-xs"
                      />
                    </div>
                    <button onClick={() => addHarvestPlan(selectedPlot.id)} className="w-full bg-[#15803D] text-white text-xs font-bold py-2 rounded-lg">
                      Save Harvest Batch
                    </button>
                  </div>
                )}

                {plotHarvests.length === 0 ? (
                  <p className="text-[11px] text-[#6B7280]">No harvest batches recorded yet for this farm.</p>
                ) : (
                  <div className="space-y-1.5">
                    {plotHarvests.map((h) => (
                      <div key={h._id} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-[#1A1A1A] dark:text-white">
                              {h.cropName} · {h.estimatedQuantityKg} kg
                            </p>
                            <p className="text-[10px] text-[#6B7280]">
                              Expected: {new Date(h.expectedHarvestDate).toLocaleDateString("en-IN")}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => sendHarvestToSell(h.cropName, h.estimatedQuantityKg, selectedPlot.name)}
                              className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-[#1E3D26] text-white"
                            >
                              Sell →
                            </button>
                            <button
                              onClick={() => advanceHarvestStatus(h)}
                              className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-[#ECF5EE] text-[#15803D]"
                            >
                              {h.status} ›
                            </button>
                          </div>
                        </div>
                        <p className="text-[10px] text-[#5B6B61] dark:text-[#9CA3AF] bg-[#FAF8F2] dark:bg-[#141A16] rounded-lg px-2 py-1">
                          📦 Batch Passport (user record): {selectedPlot.name} ({selectedPlot.district || activeLoc.district}) · Sown {new Date(h.sowingDate).toLocaleDateString("en-IN")} · {selectedPlot.soilType || "soil"} · {h.status}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="divide-y divide-[#F3EDE0] dark:divide-[#2F3531]">
                {selectedPlot.tasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(selectedPlot.id, task.id)}
                    className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-[#F9F5EE] dark:hover:bg-[#181818]"
                  >
                    <div className={`w-5 h-5 rounded-lg border-2 flex-shrink-0 flex items-center justify-center ${task.done ? "bg-[#15803D] border-[#15803D]" : "border-[#D1D5DB]"}`}>
                      {task.done && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-xs font-semibold ${task.done ? "line-through text-[#9CA3AF]" : "text-[#1C241B] dark:text-white"}`}>{task.task}</div>
                      <div className="text-[10px] text-[#9CA3AF] mt-0.5">Day {task.day} · {task.dueDate}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Plot Expense & Decision Journal (Saved Locally) */}
              <div className="p-4 bg-[#FAF8F2] dark:bg-[#141A16] border-t border-[#E5E0D4] dark:border-[#2A362E] space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1E3D26] dark:text-[#E9B94E]">
                    Farm Expense & Decision Journal
                  </p>
                  <span className="text-xs font-extrabold text-[#1E3D26] dark:text-white">
                    Recorded Total: ₹{plotExpenseTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Item (Seeds, Urea, Labour)"
                    value={expForm.item}
                    onChange={(e) => setExpForm({ ...expForm, item: e.target.value })}
                    className="sm:col-span-2 bg-white dark:bg-[#1C241F] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Cost (₹)"
                    value={expForm.amount}
                    onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                    className="bg-white dark:bg-[#1C241F] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-2 text-xs outline-none"
                  />
                  <button
                    onClick={() => addPlotExpense(selectedPlot.id)}
                    className="bg-[#1E3D26] text-white text-xs font-bold py-2 rounded-xl"
                  >
                    + Log Cost
                  </button>
                </div>
                {plotExpenses.length > 0 && (
                  <div className="space-y-1.5">
                    {plotExpenses.slice(0, 5).map((ex) => (
                      <div key={ex.id} className="bg-white dark:bg-[#1C241F] border border-[#E5E0D4] dark:border-[#2A362E] rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                        <span>{ex.item} <span className="text-[10px] text-[#5B6B61]">({ex.date})</span></span>
                        <span className="font-bold text-[#1E3D26] dark:text-white">₹{Number(ex.amount).toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <WaterIoTPanel selectedPlot={selectedPlot} />
          </div>
        )}
      </div>
    </div>
  );
}
