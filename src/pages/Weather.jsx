import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { INDIA_LOCATIONS, SOIL_TYPES, IRRIGATION_SOURCES, getSavedLocation } from "../data/locations.js";
import { CROP_LIBRARY } from "../data/crops.js";

function degToCompass(deg) {
  if (deg === undefined || deg === null) return "--";
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(deg / 22.5) % 16];
}

function buildFarmAdvisory(weather, cropName, stage) {
  if (!weather) return null;
  const temp = weather.temperature_2m;
  const wind = weather.wind_speed_10m;
  const humidity = weather.relative_humidity_2m;
  const rain = weather.rain || 0;

  const alerts = [];
  const actions = [];

  if (wind >= 18) {
    alerts.push({ level: "warn", title: `Strong Wind (${wind} km/h)`, msg: "Avoid pesticide/foliar spraying today due to spray drift risk." });
    actions.push("Delay foliar sprays until wind drops below 12–15 km/h (early morning or late evening).");
  }
  if (rain >= 10) {
    alerts.push({ level: "warn", title: `Rain Expected (${rain} mm)`, msg: "Pause fertilizer top-dressing and open field drainage channels." });
    actions.push("Ensure drainage channels are clear so roots do not suffer waterlogging.");
  }
  if (temp >= 38) {
    alerts.push({ level: "danger", title: `Heat Stress Alert (${temp}°C)`, msg: "High evaporation; flower drop risk in flowering vegetables/pulses." });
    actions.push("Schedule light irrigation in early morning or evening; retain surface mulch.");
  }
  if (humidity >= 80) {
    alerts.push({ level: "info", title: `High Humidity (${humidity}%)`, msg: "Favourable conditions for fungal leaf spots, blast, or mildew." });
    actions.push(`Inspect ${cropName} (${stage}) lower leaves closely for early fungal spots.`);
  }

  if (actions.length === 0) {
    actions.push(`Weather is generally calm for field operations in ${cropName} (${stage}). Follow standard irrigation and monitoring.`);
  }

  return { alerts, actions };
}

export default function Weather() {
  const navigate = useNavigate();
  const [loc, setLoc] = useState(getSavedLocation);
  const [savedFarms, setSavedFarms] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_farms_locations")) || []; } catch { return []; }
  });
  const [cropId, setCropId] = useState("rice");
  const [stage, setStage] = useState("Vegetative");
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const states = Object.keys(INDIA_LOCATIONS);
  const districts = Object.keys(INDIA_LOCATIONS[loc.state] || {});
  const mandals = INDIA_LOCATIONS[loc.state]?.[loc.district]?.mandals || [];

  const fetchWeather = async (lat, lon) => {
    setLoading(true);
    setError("");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,rain,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=Asia%2FKolkata`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setWeatherData(json);
      setLastUpdated(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
    } catch (err) {
      setError("Live weather feed unavailable right now. Check connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    localStorage.setItem("mf_active_location", JSON.stringify(loc));
    fetchWeather(loc.lat || 16.3067, loc.lon || 80.4365);
  }, [loc]);

  const handleStateChange = (newState) => {
    const firstDist = Object.keys(INDIA_LOCATIONS[newState])[0];
    const dInfo = INDIA_LOCATIONS[newState][firstDist];
    setLoc({
      ...loc,
      state: newState,
      district: firstDist,
      mandal: dInfo.mandals[0] || "",
      pincode: `${dInfo.pinPrefix}001`,
      lat: dInfo.lat,
      lon: dInfo.lon,
    });
  };

  const handleDistrictChange = (newDist) => {
    const dInfo = INDIA_LOCATIONS[loc.state]?.[newDist];
    if (!dInfo) return;
    setLoc({
      ...loc,
      district: newDist,
      mandal: dInfo.mandals[0] || "",
      pincode: `${dInfo.pinPrefix}001`,
      lat: dInfo.lat,
      lon: dInfo.lon,
    });
  };

  const useGPS = () => {
    if (!navigator.geolocation) return setError("GPS not supported in this browser");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoc({ ...loc, village: "GPS Coordinates", lat: Number(pos.coords.latitude.toFixed(4)), lon: Number(pos.coords.longitude.toFixed(4)) });
      },
      () => setError("GPS permission denied — using selected district location instead.")
    );
  };

  const saveFarmProfile = () => {
    const entry = { id: Date.now(), ...loc, cropId, stage };
    const next = [entry, ...savedFarms].slice(0, 5);
    setSavedFarms(next);
    localStorage.setItem("mf_farms_locations", JSON.stringify(next));
  };

  const selectedCrop = CROP_LIBRARY.find((c) => c.id === cropId) || CROP_LIBRARY[0];
  const current = weatherData?.current;
  const daily = weatherData?.daily;
  const hourly = weatherData?.hourly;
  const advisory = buildFarmAdvisory(current, selectedCrop.name, stage);

  return (
    <div className="min-h-screen bg-[#F7F5ED] dark:bg-[#181818] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#212422]/95 backdrop-blur-md border-b border-[#E3DEC9] dark:border-[#2F3531]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-xs font-bold text-[#174C35] dark:text-[#E9B94E] bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="text-base md:text-lg font-extrabold text-[#174C35] dark:text-white font-heading">Weather & Farm Intelligence</h1>
              <p className="text-[11px] text-[#636B66] dark:text-[#9CA3AF]">
                {loc.village ? `${loc.village}, ` : ""}{loc.mandal ? `${loc.mandal}, ` : ""}{loc.district}, {loc.state} ({loc.pincode})
              </p>
            </div>
          </div>
          <button onClick={() => fetchWeather(loc.lat, loc.lon)} className="bg-[#174C35] text-white text-xs font-bold px-3.5 py-2 rounded-xl">
            Refresh
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-5 space-y-5">
        {/* Location Hierarchy & Crop Context Card */}
        <section className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold font-heading">Farm Location & Crop Context (India)</h2>
            <div className="flex gap-2">
              <button onClick={useGPS} className="text-xs font-bold text-[#174C35] dark:text-[#E9B94E] bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] px-3 py-1.5 rounded-xl">
                📍 Optional GPS
              </button>
              <button onClick={saveFarmProfile} className="text-xs font-bold text-white bg-[#347A48] px-3 py-1.5 rounded-xl">
                + Save Farm Field
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">State</label>
              <select value={loc.state} onChange={(e) => handleStateChange(e.target.value)} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 font-semibold outline-none">
                {states.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">District</label>
              <select value={loc.district} onChange={(e) => handleDistrictChange(e.target.value)} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 font-semibold outline-none">
                {districts.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">Mandal / Taluk</label>
              <select value={loc.mandal} onChange={(e) => setLoc({ ...loc, mandal: e.target.value })} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 font-semibold outline-none">
                {mandals.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">Village / PIN</label>
              <div className="flex gap-1.5">
                <input type="text" placeholder="Village" value={loc.village || ""} onChange={(e) => setLoc({ ...loc, village: e.target.value })} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 outline-none" />
                <input type="text" placeholder="PIN" maxLength={6} value={loc.pincode || ""} onChange={(e) => setLoc({ ...loc, pincode: e.target.value })} className="w-20 bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2 py-2 outline-none" />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">Soil Type</label>
              <select value={loc.soil || SOIL_TYPES[0]} onChange={(e) => setLoc({ ...loc, soil: e.target.value })} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 outline-none">
                {SOIL_TYPES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">Irrigation</label>
              <select value={loc.irrigation || IRRIGATION_SOURCES[0]} onChange={(e) => setLoc({ ...loc, irrigation: e.target.value })} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 outline-none">
                {IRRIGATION_SOURCES.map((i) => <option key={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">Active Crop</label>
              <select value={cropId} onChange={(e) => setCropId(e.target.value)} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 font-semibold outline-none">
                {CROP_LIBRARY.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#636B66] uppercase block mb-1">Growth Stage</label>
              <select value={stage} onChange={(e) => setStage(e.target.value)} className="w-full bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-2.5 py-2 outline-none">
                {selectedCrop.stages.map((st) => <option key={st}>{st}</option>)}
              </select>
            </div>
          </div>

          {savedFarms.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E3DEC9] dark:border-[#2F3531]">
              <span className="text-[11px] font-bold text-[#636B66]">Saved Fields:</span>
              {savedFarms.map((f) => (
                <button key={f.id} onClick={() => { setLoc(f); setCropId(f.cropId); setStage(f.stage); }} className="text-[11px] bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] px-2.5 py-1 rounded-lg font-semibold">
                  {f.village || f.district} ({f.cropId})
                </button>
              ))}
            </div>
          )}
        </section>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-2xl p-4 text-xs text-red-700 dark:text-red-300 font-semibold">
            ⚠️ {error}
          </div>
        )}

        {/* Current Conditions Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-24 bg-white dark:bg-[#212422] rounded-2xl skeleton-pulse" />)}
          </div>
        ) : current && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="bg-[#174C35] text-white rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#E9B94E] font-bold">Temperature</p>
                <p className="text-3xl font-extrabold font-heading mt-1">{current.temperature_2m}°C</p>
                <p className="text-[11px] text-[#D1E7D8] mt-1">
                  Min {daily?.temperature_2m_min?.[0]}° / Max {daily?.temperature_2m_max?.[0]}°
                </p>
              </div>
              <div className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#636B66] font-bold">Wind Speed</p>
                <p className="text-2xl font-extrabold font-heading mt-1">{current.wind_speed_10m} <span className="text-xs">km/h</span></p>
                <p className="text-[11px] text-[#347A48] mt-1 font-semibold">
                  Direction: {degToCompass(current.wind_direction_10m)} ({current.wind_direction_10m}°)
                </p>
              </div>
              <div className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#636B66] font-bold">Humidity</p>
                <p className="text-2xl font-extrabold font-heading mt-1">{current.relative_humidity_2m}%</p>
                <p className="text-[11px] text-[#636B66] mt-1">{current.relative_humidity_2m >= 80 ? "High fungal risk" : "Normal disease risk"}</p>
              </div>
              <div className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#636B66] font-bold">Rainfall (Now / Today)</p>
                <p className="text-2xl font-extrabold font-heading mt-1">{current.rain} <span className="text-xs">mm</span></p>
                <p className="text-[11px] text-[#636B66] mt-1">24h Forecast: {daily?.precipitation_sum?.[0] ?? 0} mm</p>
              </div>
              <div className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4 col-span-2 md:col-span-1">
                <p className="text-[10px] uppercase tracking-wider text-[#636B66] font-bold">Data Source & Time</p>
                <p className="text-xs font-extrabold font-heading mt-1">Open-Meteo Forecast</p>
                <p className="text-[11px] text-[#636B66] mt-1">Updated: {lastUpdated || "--"} IST</p>
              </div>
            </div>

            {/* Forecast -> Impact -> Action Farm Advisory */}
            {advisory && (
              <section className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-[#174C35] dark:text-[#E9B94E] font-heading">
                    Farm Advisory: {selectedCrop.name} ({stage})
                  </h2>
                  <button onClick={() => navigate(`/research?crop=${selectedCrop.id}`)} className="text-xs font-bold text-[#347A48] underline">
                    Research {selectedCrop.name} →
                  </button>
                </div>

                {advisory.alerts.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {advisory.alerts.map((al, idx) => (
                      <div key={idx} className="bg-[#FDF4DC] dark:bg-[#2B2416] border border-[#E9B94E] rounded-xl p-3 text-xs">
                        <p className="font-extrabold text-[#5C4108] dark:text-[#FDE68A]">⚠️ {al.title}</p>
                        <p className="text-[#5C4108] dark:text-[#FDE68A] mt-0.5">{al.msg}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-[#F7F5ED] dark:bg-[#181818] rounded-xl p-3 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase text-[#636B66]">Recommended Field Action</p>
                  {advisory.actions.map((act, i) => (
                    <p key={i} className="text-xs font-semibold">• {act}</p>
                  ))}
                </div>
              </section>
            )}

            {/* Next 12 Hours Forecast */}
            {hourly && (
              <section className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4">
                <h2 className="text-sm font-extrabold font-heading mb-3">Hourly Forecast (Next 12 Hours)</h2>
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {hourly.time.slice(0, 12).map((t, i) => (
                    <div key={t} className="flex-shrink-0 bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl px-3 py-2.5 text-center min-w-[78px]">
                      <p className="text-[10px] font-bold text-[#636B66]">{t.slice(11, 16)}</p>
                      <p className="text-sm font-extrabold mt-1">{hourly.temperature_2m[i]}°C</p>
                      <p className="text-[10px] text-[#347A48] font-semibold mt-0.5">💨 {hourly.wind_speed_10m[i]}</p>
                      <p className="text-[10px] text-[#636B66]">💧 {hourly.rain[i]}mm</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 7-Day Forecast */}
            {daily && (
              <section className="bg-white dark:bg-[#212422] border border-[#E3DEC9] dark:border-[#2F3531] rounded-2xl p-4">
                <h2 className="text-sm font-extrabold font-heading mb-3">7-Day Farm Outlook</h2>
                <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
                  {daily.time.map((day, i) => (
                    <div key={day} className="bg-[#F7F5ED] dark:bg-[#181818] border border-[#E3DEC9] dark:border-[#2F3531] rounded-xl p-3 flex md:flex-col items-center justify-between text-xs">
                      <span className="font-bold">{new Date(day).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })}</span>
                      <span className="font-extrabold text-[#174C35] dark:text-[#E9B94E] md:my-1">
                        {daily.temperature_2m_max[i]}° / {daily.temperature_2m_min[i]}°
                      </span>
                      <span className="text-[10px] text-[#636B66]">🌧 {daily.precipitation_sum[i]}mm · 💨 {daily.wind_speed_10m_max[i]}km/h</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <p className="text-[11px] text-[#636B66] dark:text-[#9CA3AF]">
          Note: Forecast powered by Open-Meteo (GFS/ECMWF) for your chosen coordinates ({loc.lat}, {loc.lon}). For official district severe-weather warnings and Agromet Bulletins, verify with <strong>mausam.imd.gov.in</strong> / IMD Agromet.
        </p>
      </div>
    </div>
  );
}
