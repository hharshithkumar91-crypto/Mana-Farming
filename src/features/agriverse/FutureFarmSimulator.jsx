import React, { useState } from "react";
import { SIMULATOR_CROPS, buildRotationSequence, simulateScenario } from "./agriverseData.js";

function ScenarioColumn({ title, state, onChange }) {
  return (
    <div className="mf-card p-4 space-y-3">
      <h3 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">{title}</h3>
      <div className="space-y-2.5 text-xs">
        <label className="block">
          <span className="font-bold text-[var(--mf-text-muted)] block mb-1">Crop</span>
          <select
            value={state.cropId}
            onChange={(e) => onChange({ ...state, cropId: e.target.value })}
            className="w-full mf-input rounded-xl px-3 py-2 font-semibold"
          >
            {SIMULATOR_CROPS.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="font-bold text-[var(--mf-text-muted)] block mb-1">Irrigation Method</span>
          <select
            value={state.irrigationMethod}
            onChange={(e) => onChange({ ...state, irrigationMethod: e.target.value })}
            className="w-full mf-input rounded-xl px-3 py-2 font-semibold"
          >
            <option value="drip">Drip Irrigation</option>
            <option value="sprinkler">Sprinkler</option>
            <option value="flood">Surface / Flood</option>
            <option value="rainfed">Rainfed Only</option>
          </select>
        </label>

        <label className="block">
          <span className="font-bold text-[var(--mf-text-muted)] block mb-1">Rainfall Assumption</span>
          <select
            value={state.rainfallAssumption}
            onChange={(e) => onChange({ ...state, rainfallAssumption: e.target.value })}
            className="w-full mf-input rounded-xl px-3 py-2 font-semibold"
          >
            <option value="normal">Normal Monsoon</option>
            <option value="deficit">Deficit (-25% Rain)</option>
            <option value="excess">Heavy Spells (+25% Rain)</option>
          </select>
        </label>

        <label className="block">
          <span className="font-bold text-[var(--mf-text-muted)] block mb-1">Sowing Timing</span>
          <select
            value={state.sowingTiming}
            onChange={(e) => onChange({ ...state, sowingTiming: e.target.value })}
            className="w-full mf-input rounded-xl px-3 py-2 font-semibold"
          >
            <option value="timely">Timely (Within KVK Window)</option>
            <option value="delayed">Delayed (+2 Weeks)</option>
          </select>
        </label>
      </div>
    </div>
  );
}

export default function FutureFarmSimulator() {
  const [scenarioA, setScenarioA] = useState({
    cropId: "paddy",
    irrigationMethod: "flood",
    rainfallAssumption: "deficit",
    sowingTiming: "delayed",
  });
  const [scenarioB, setScenarioB] = useState({
    cropId: "groundnut",
    irrigationMethod: "drip",
    rainfallAssumption: "deficit",
    sowingTiming: "timely",
  });

  const outA = simulateScenario(scenarioA);
  const outB = simulateScenario(scenarioB);
  const rotation = buildRotationSequence(scenarioA.cropId);

  return (
    <div className="space-y-4">
      <div className="bg-[#FFF8E6] border border-[#EED9A1] rounded-2xl p-3.5 text-xs text-[#72551B]">
        <strong>Educational Scenario Model:</strong> Compares relative crop water demand and seasonal weather assumptions using standard agronomy baselines. Always confirm local varieties and irrigation schedules with your KVK.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ScenarioColumn title="Scenario A" state={scenarioA} onChange={setScenarioA} />
        <ScenarioColumn title="Scenario B" state={scenarioB} onChange={setScenarioB} />
      </div>

      <div className="mf-card p-5 overflow-x-auto">
        <h3 className="text-sm font-extrabold text-[var(--mf-text)] mb-3">Side-by-Side Comparison</h3>
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--mf-border)] text-[var(--mf-text-muted)]">
              <th className="py-2 pr-3">Metric</th>
              <th className="py-2 px-3">Scenario A ({outA.cropName})</th>
              <th className="py-2 pl-3">Scenario B ({outB.cropName})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--mf-border)] text-[var(--mf-text)]">
            <tr>
              <td className="py-2.5 pr-3 font-bold">Cycle Duration</td>
              <td className="py-2.5 px-3">{outA.durationDays} days</td>
              <td className="py-2.5 pl-3">{outB.durationDays} days</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-bold">Est. Crop Water Need</td>
              <td className="py-2.5 px-3">{outA.estimatedWaterRequirementMm} mm ({outA.irrigationLabel})</td>
              <td className="py-2.5 pl-3">{outB.estimatedWaterRequirementMm} mm ({outB.irrigationLabel})</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-bold">Supplemental Irrigation Gap</td>
              <td className="py-2.5 px-3">{outA.estimatedSupplementalNeedMm} mm</td>
              <td className="py-2.5 pl-3">{outB.estimatedSupplementalNeedMm} mm</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-bold">Drought Tolerance</td>
              <td className="py-2.5 px-3">{outA.droughtTolerance}</td>
              <td className="py-2.5 pl-3">{outB.droughtTolerance}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-bold">Moisture / Weather Risk</td>
              <td className="py-2.5 px-3 font-bold">{outA.moistureRisk}</td>
              <td className="py-2.5 pl-3 font-bold">{outB.moistureRisk}</td>
            </tr>
          </tbody>
        </table>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-xs text-[var(--mf-text-muted)]">
          <div className="mf-surface-alt p-3">
            <strong>Scenario A Note:</strong> {outA.riskExplanation}
          </div>
          <div className="mf-surface-alt p-3">
            <strong>Scenario B Note:</strong> {outB.riskExplanation}
          </div>
        </div>
      </div>

      {/* Crop Rotation Sequence Planner */}
      <div className="mf-card p-5 space-y-3">
        <div>
          <h3 className="text-sm font-extrabold text-[var(--mf-text)] font-heading">
            3-Season Crop Rotation Planner (For {outA.cropName})
          </h3>
          <p className="text-xs text-[var(--mf-text-muted)] mt-0.5">{rotation.principle}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {rotation.steps.map((step) => (
            <div key={step.season} className="mf-surface-alt p-3.5 space-y-1 text-xs">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--mf-accent)]">{step.season}</p>
              <p className="font-extrabold text-[var(--mf-text)]">{step.crop}</p>
              <p className="text-[var(--mf-text-muted)] leading-relaxed">{step.benefit}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
