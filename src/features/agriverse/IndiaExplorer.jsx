import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { INDIA_LOCATIONS, getSavedLocation } from "../../data/locations.js";
import { CROP_LIBRARY } from "../../data/crops.js";
import { AGRO_INSTITUTIONS } from "./agriverseData.js";

export default function IndiaExplorer() {
  const navigate = useNavigate();
  const initial = getSavedLocation();
  const [stateName, setStateName] = useState(INDIA_LOCATIONS[initial.state] ? initial.state : "Andhra Pradesh");
  const districts = Object.keys(INDIA_LOCATIONS[stateName] || {});
  const [districtName, setDistrictName] = useState(
    INDIA_LOCATIONS[stateName]?.[initial.district] ? initial.district : districts[0]
  );

  const handleStateChange = (nextState) => {
    setStateName(nextState);
    const nextDistricts = Object.keys(INDIA_LOCATIONS[nextState] || {});
    setDistrictName(nextDistricts[0] || "");
  };

  const info = INDIA_LOCATIONS[stateName]?.[districtName];
  const zone = info?.zone || "Default";
  const institutions = AGRO_INSTITUTIONS[stateName] || [];

  const matchingCalendars = CROP_LIBRARY.map((crop) => ({
    id: crop.id,
    name: crop.name,
    category: crop.category,
    calendar: crop.calendars?.[zone] || crop.calendars?.Default,
    source: crop.source,
  }));

  const saveAsActiveRegion = () => {
    if (!info) return;
    localStorage.setItem(
      "mf_active_location",
      JSON.stringify({
        ...initial,
        state: stateName,
        district: districtName,
        mandal: info.mandals?.[0] || "",
        lat: info.lat,
        lon: info.lon,
      })
    );
    navigate("/weather");
  };

  return (
    <div className="space-y-5">
      <section className="mf-card p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display text-[var(--mf-text)]">
              India Agro-Climatic & District Explorer
            </h2>
            <p className="text-xs text-[var(--mf-text-muted)]">
              Explore state & district agro-climatic zones, sowing calendars, and agricultural universities
            </p>
          </div>
          {info && (
            <button type="button" onClick={saveAsActiveRegion} className="mf-btn-primary text-xs px-4 py-2 rounded-xl">
              Set {districtName} as My Farm Region →
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.keys(INDIA_LOCATIONS).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleStateChange(st)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors ${
                stateName === st
                  ? "bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] border-[var(--mf-accent)]"
                  : "mf-input hover:border-[var(--mf-accent)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="mf-surface-alt p-4 space-y-2">
            <label className="text-xs font-extrabold text-[var(--mf-text)] block">
              Select District in {stateName}
            </label>
            <select
              value={districtName}
              onChange={(e) => setDistrictName(e.target.value)}
              className="w-full mf-input rounded-xl px-3 py-2 text-xs font-bold"
            >
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            {info && (
              <div className="text-xs text-[var(--mf-text-muted)] space-y-1 pt-2">
                <p><strong>Agro-Climatic Zone:</strong> {zone}</p>
                <p><strong>Coordinates:</strong> {info.lat.toFixed(2)}°N, {info.lon.toFixed(2)}°E</p>
                <p><strong>Sample Mandals / Taluks:</strong> {info.mandals.join(", ")}</p>
              </div>
            )}
          </div>

          <div className="md:col-span-2 mf-surface-alt p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--mf-accent)]">
              Verified Research Institutions & Universities ({stateName})
            </h3>
            {institutions.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {institutions.map((inst) => (
                  <div key={inst.name} className="mf-card p-3">
                    <p className="text-xs font-extrabold text-[var(--mf-text)]">{inst.name}</p>
                    <p className="text-[11px] text-[var(--mf-text-muted)] mt-1">{inst.focus}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--mf-text-muted)]">Consult your district Krishi Vigyan Kendra (KVK) for localized sowing cut-offs.</p>
            )}
          </div>
        </div>
      </section>

      <section className="mf-card p-5 space-y-3">
        <h3 className="text-base font-extrabold text-[var(--mf-text)] font-heading">
          Regional Crop Calendars for {districtName} ({zone})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {matchingCalendars.slice(0, 8).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(`/research?crop=${item.id}`)}
              className="mf-surface-alt p-3.5 text-left hover:border-[var(--mf-accent)] space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[var(--mf-text)]">{item.name}</span>
                <span className="text-[10px] font-bold text-[var(--mf-accent)]">{item.category}</span>
              </div>
              <p className="text-xs text-[var(--mf-text-muted)] leading-relaxed">{item.calendar}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
