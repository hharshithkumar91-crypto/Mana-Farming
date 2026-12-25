import React, { useEffect, useState } from "react";
import { api } from "../../api.js";
import { SourceBadge } from "../../components/common/ThemeStates.jsx";

const LOCAL_WATER_KEY = "mf_water_logs";

export default function WaterIoTPanel({ selectedPlot }) {
  const isAuthenticated = Boolean(api.isConfigured() && localStorage.getItem("mf_token"));
  const [waterLogs, setWaterLogs] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_WATER_KEY)) || []; } catch { return []; }
  });
  const [devices, setDevices] = useState([]);
  const [newTokenBanner, setNewTokenBanner] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [waterForm, setWaterForm] = useState({
    method: "drip",
    durationMinutes: "45",
    waterUsedLitres: "1200",
    soilMoisturePercent: "",
    lowMoistureThreshold: "25",
    notes: "",
  });
  const [deviceForm, setDeviceForm] = useState({
    name: "",
    hardwareType: "esp32_soil",
  });
  const [readingsByDevice, setReadingsByDevice] = useState({});

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    Promise.all([
      api.getWaterLogs().catch(() => null),
      api.getIotDevices().catch(() => null),
    ]).then(([wRes, dRes]) => {
      if (!active) return;
      if (wRes?.logs) setWaterLogs(wRes.logs);
      if (dRes?.devices) setDevices(dRes.devices);
    });
    return () => { active = false; };
  }, [isAuthenticated]);

  const plotWaterLogs = waterLogs.filter(
    (log) => String(log.farm?._id || log.farm || log.plotId) === String(selectedPlot.id)
  );
  const plotDevices = devices.filter(
    (dev) => String(dev.farm?._id || dev.farm) === String(selectedPlot.id)
  );

  const handleAddWaterLog = async () => {
    setStatusMsg("");
    const duration = Number(waterForm.durationMinutes) || 0;
    const litres = Number(waterForm.waterUsedLitres) || 0;
    const moisture = waterForm.soilMoisturePercent === "" ? null : Number(waterForm.soilMoisturePercent);
    const threshold = Number(waterForm.lowMoistureThreshold) || 25;

    if (moisture !== null && (!Number.isFinite(moisture) || moisture < 0 || moisture > 100)) {
      return setStatusMsg("Soil moisture must be between 0% and 100%.");
    }

    if (isAuthenticated && /^[a-f0-9]{24}$/i.test(String(selectedPlot.id))) {
      try {
        const res = await api.createWaterLog({
          farm: selectedPlot.id,
          method: waterForm.method,
          durationMinutes: duration,
          waterUsedLitres: litres,
          soilMoisturePercent: moisture,
          lowMoistureThreshold: threshold,
          notes: waterForm.notes,
        });
        setWaterLogs((prev) => [res.log, ...prev]);
        setWaterForm({ ...waterForm, soilMoisturePercent: "", notes: "" });
        return setStatusMsg("Water observation saved to your account.");
      } catch (err) {
        return setStatusMsg(err?.message || "Could not save water log to server.");
      }
    }

    const localEntry = {
      _id: `local_${Date.now()}`,
      plotId: selectedPlot.id,
      method: waterForm.method,
      durationMinutes: duration,
      waterUsedLitres: litres,
      soilMoisturePercent: moisture,
      lowMoistureThreshold: threshold,
      sourceType: "farmer_observation",
      notes: waterForm.notes.trim(),
      recordedAt: new Date().toISOString(),
    };
    const next = [localEntry, ...waterLogs];
    setWaterLogs(next);
    localStorage.setItem(LOCAL_WATER_KEY, JSON.stringify(next));
    setWaterForm({ ...waterForm, soilMoisturePercent: "", notes: "" });
    setStatusMsg("Water observation saved locally.");
  };

  const handleRegisterDevice = async () => {
    setStatusMsg("");
    setNewTokenBanner("");
    if (!isAuthenticated || !/^[a-f0-9]{24}$/i.test(String(selectedPlot.id))) {
      return setStatusMsg("Sign in and save this farm to the server to register hardware sensors.");
    }
    if (deviceForm.name.trim().length < 2) {
      return setStatusMsg("Enter a clear device name (e.g. East Borewell ESP32).");
    }
    try {
      const res = await api.registerIotDevice({
        farm: selectedPlot.id,
        name: deviceForm.name.trim(),
        hardwareType: deviceForm.hardwareType,
      });
      setDevices((prev) => [res.device, ...prev]);
      setNewTokenBanner(`Device Token (copy now, shown once): ${res.deviceToken}`);
      setDeviceForm({ name: "", hardwareType: "esp32_soil" });
    } catch (err) {
      setStatusMsg(err?.message || "Could not register device.");
    }
  };

  const loadDeviceReadings = async (deviceId) => {
    try {
      const res = await api.getDeviceReadings(deviceId);
      setReadingsByDevice((prev) => ({ ...prev, [deviceId]: res.readings || [] }));
    } catch (err) {
      setStatusMsg(err?.message || "Unable to load sensor readings.");
    }
  };

  const totalLitres = plotWaterLogs.reduce((sum, l) => sum + (Number(l.waterUsedLitres) || 0), 0);
  const lowAlerts = plotWaterLogs.filter(
    (l) => l.soilMoisturePercent !== null && l.soilMoisturePercent < (l.lowMoistureThreshold || 25)
  );

  return (
    <div className="mf-card p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">
            Mana Water & IoT Intelligence ({selectedPlot.name})
          </h3>
          <p className="text-[11px] text-[var(--mf-text-muted)]">
            Recorded litres: <strong>{totalLitres.toLocaleString("en-IN")} L</strong> · Low-moisture alerts: <strong>{lowAlerts.length}</strong>
          </p>
        </div>
        <SourceBadge kind="farmer" label="Farmer Logs + Authenticated Sensors" />
      </div>

      {statusMsg && (
        <p className="text-xs font-semibold text-[var(--mf-accent)] bg-[var(--mf-surface-alt)] border border-[var(--mf-border)] rounded-xl px-3 py-2">
          {statusMsg}
        </p>
      )}

      {newTokenBanner && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-950 font-mono break-all">
          {newTokenBanner}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
        <select
          value={waterForm.method}
          onChange={(e) => setWaterForm({ ...waterForm, method: e.target.value })}
          className="mf-input rounded-xl px-2.5 py-2 font-semibold"
        >
          <option value="drip">Drip</option>
          <option value="sprinkler">Sprinkler</option>
          <option value="furrow">Furrow</option>
          <option value="flood">Flood</option>
          <option value="rainfed_observation">Rainfed check</option>
        </select>
        <input
          type="number"
          placeholder="Minutes"
          value={waterForm.durationMinutes}
          onChange={(e) => setWaterForm({ ...waterForm, durationMinutes: e.target.value })}
          className="mf-input rounded-xl px-2.5 py-2"
        />
        <input
          type="number"
          placeholder="Litres used"
          value={waterForm.waterUsedLitres}
          onChange={(e) => setWaterForm({ ...waterForm, waterUsedLitres: e.target.value })}
          className="mf-input rounded-xl px-2.5 py-2"
        />
        <input
          type="number"
          placeholder="Soil moisture %"
          value={waterForm.soilMoisturePercent}
          onChange={(e) => setWaterForm({ ...waterForm, soilMoisturePercent: e.target.value })}
          className="mf-input rounded-xl px-2.5 py-2"
        />
        <button type="button" onClick={handleAddWaterLog} className="mf-btn-primary rounded-xl px-3 py-2 text-xs">
          + Log Water
        </button>
      </div>

      {plotWaterLogs.length > 0 && (
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {plotWaterLogs.slice(0, 6).map((log) => {
            const isLow = log.soilMoisturePercent !== null && log.soilMoisturePercent < (log.lowMoistureThreshold || 25);
            return (
              <div key={log._id} className="mf-surface-alt px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold uppercase text-[var(--mf-accent)]">{log.method}</span>
                  {" · "}
                  <span>{log.waterUsedLitres} L ({log.durationMinutes} min)</span>
                  {log.soilMoisturePercent !== null && (
                    <span className={`ml-2 font-bold ${isLow ? "text-red-600" : "text-emerald-700"}`}>
                      Moisture {log.soilMoisturePercent}%{isLow ? " (Below threshold)" : ""}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[var(--mf-text-muted)]">
                  {new Date(log.recordedAt).toLocaleDateString("en-IN")} · Farmer entry
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* ESP32 / Field IoT Section */}
      <div className="border-t border-[var(--mf-border)] pt-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--mf-text-muted)]">
            IoT Sensor Registry (ESP32 / Soil Probe)
          </p>
          <SourceBadge kind="hardware" label="No simulated readings" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <input
            type="text"
            placeholder="Sensor name (e.g. Plot-1 ESP32)"
            value={deviceForm.name}
            onChange={(e) => setDeviceForm({ ...deviceForm, name: e.target.value })}
            className="sm:col-span-2 mf-input rounded-xl px-3 py-2"
          />
          <select
            value={deviceForm.hardwareType}
            onChange={(e) => setDeviceForm({ ...deviceForm, hardwareType: e.target.value })}
            className="mf-input rounded-xl px-3 py-2 font-semibold"
          >
            <option value="esp32_soil">ESP32 Soil Probe</option>
            <option value="weather_node">Field Weather Node</option>
            <option value="drip_valve">Drip Flow Sensor</option>
          </select>
          <button type="button" onClick={handleRegisterDevice} className="mf-btn-secondary rounded-xl px-3 py-2 text-xs">
            Register Sensor
          </button>
        </div>

        {plotDevices.length === 0 ? (
          <p className="text-[11px] text-[var(--mf-text-muted)]">
            No physical IoT sensors registered for this farm yet. Readings appear only after an authenticated device posts telemetry to <code>/v1/iot/readings</code>.
          </p>
        ) : (
          <div className="space-y-2">
            {plotDevices.map((dev) => {
              const readings = readingsByDevice[dev._id];
              return (
                <div key={dev._id} className="mf-surface-alt p-3 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-[var(--mf-text)]">{dev.name} ({dev.hardwareType})</p>
                      <p className="text-[10px] text-[var(--mf-text-muted)]">
                        ID: {dev._id} · Status: {dev.status} · Last signal: {dev.lastSeenAt ? new Date(dev.lastSeenAt).toLocaleString("en-IN") : "Awaiting first hardware upload"}
                      </p>
                    </div>
                    <button type="button" onClick={() => loadDeviceReadings(dev._id)} className="mf-btn-secondary text-[11px] px-3 py-1 rounded-lg">
                      Check Readings
                    </button>
                  </div>
                  {Array.isArray(readings) && (
                    readings.length === 0 ? (
                      <p className="text-[11px] text-[var(--mf-text-muted)]">No readings received from hardware yet.</p>
                    ) : (
                      <div className="space-y-1">
                        {readings.slice(0, 3).map((r) => (
                          <div key={r._id} className="bg-[var(--mf-surface)] rounded-lg px-2.5 py-1.5 flex flex-wrap justify-between text-[11px]">
                            <span>Moisture: {r.soilMoisturePercent ?? "—"}% · Temp: {r.soilTemperatureC ?? "—"}°C</span>
                            <span className="text-[var(--mf-text-muted)]">{new Date(r.recordedAt).toLocaleString("en-IN")}</span>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
