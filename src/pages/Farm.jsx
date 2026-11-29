import React, { useState } from "react";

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

function getToday() { return new Date().toISOString().split("T")[0]; }

export default function Farm() {
  const [plots, setPlots] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_plots")) || []; } catch { return []; }
  });
  const [adding, setAdding] = useState(false);
  const [newPlot, setNewPlot] = useState({ name: "", crop: "Paddy", area: "", sowDate: getToday() });
  const [selected, setSelected] = useState(null);

  const savePlots = (p) => { setPlots(p); localStorage.setItem("mf_plots", JSON.stringify(p)); };

  const addPlot = () => {
    if (!newPlot.name.trim()) return;
    const tasks = CROP_TEMPLATES[newPlot.crop].map((t, i) => ({
      ...t, id: i, done: false,
      dueDate: new Date(new Date(newPlot.sowDate).getTime() + t.day * 86400000).toLocaleDateString("en-IN"),
    }));
    const plot = { id: Date.now(), ...newPlot, tasks };
    const next = [plot, ...plots];
    savePlots(next);
    setAdding(false);
    setSelected(plot.id);
    setNewPlot({ name: "", crop: "Paddy", area: "", sowDate: getToday() });
  };

  const toggleTask = (plotId, taskId) => {
    const next = plots.map((p) =>
      p.id === plotId
        ? { ...p, tasks: p.tasks.map((t) => t.id === taskId ? { ...t, done: !t.done } : t) }
        : p
    );
    savePlots(next);
  };

  const deletePlot = (plotId) => {
    const next = plots.filter((p) => p.id !== plotId);
    savePlots(next);
    if (selected === plotId) setSelected(null);
  };

  const selectedPlot = plots.find((p) => p.id === selected);
  const doneTasks = selectedPlot?.tasks.filter((t) => t.done).length || 0;
  const totalTasks = selectedPlot?.tasks.length || 0;
  const pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24">
      <div className="bg-white border-b border-[#E6DFD1] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-[#1C241B] font-['Manrope']">My Farm</h1>
            <p className="text-xs text-[#5C665A] font-['Manrope']">{plots.length} plot{plots.length !== 1 ? "s" : ""} managed</p>
          </div>
          <button onClick={() => setAdding(true)}
            className="bg-[#166534] text-white text-xs font-bold font-['Manrope'] px-3 py-2 rounded-xl active:scale-95 transition-transform">
            + Add Plot
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* Add plot form */}
        {adding && (
          <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#1C241B] text-sm font-['Manrope']">Add New Plot</h2>
              <button onClick={() => setAdding(false)} className="text-[#9CA3AF] text-xl">✕</button>
            </div>
            {[
              { label: "Plot Name", key: "name", placeholder: "e.g. North Field", type: "text" },
              { label: "Area (acres)", key: "area", placeholder: "e.g. 3", type: "number" },
            ].map((f) => (
              <div key={f.key}>
                <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">{f.label}</label>
                <input type={f.type} placeholder={f.placeholder} value={newPlot[f.key]}
                  onChange={(e) => setNewPlot((n) => ({ ...n, [f.key]: e.target.value }))}
                  className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#166534]/30" />
              </div>
            ))}
            <div>
              <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Crop</label>
              <div className="grid grid-cols-3 gap-2">
                {CROPS.map((c) => (
                  <button key={c} onClick={() => setNewPlot((n) => ({ ...n, crop: c }))}
                    className={`py-2 rounded-xl text-xs font-bold font-['Manrope'] border transition-all ${newPlot.crop === c ? "bg-[#166534] text-white border-[#166534]" : "bg-[#F9F5EE] text-[#5C665A] border-[#E6DFD1]"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Sowing Date</label>
              <input type="date" value={newPlot.sowDate}
                onChange={(e) => setNewPlot((n) => ({ ...n, sowDate: e.target.value }))}
                className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none" />
            </div>
            <button onClick={addPlot}
              className="w-full bg-[#166534] text-white font-bold font-['Manrope'] py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
              Create Plot & Generate Calendar
            </button>
          </div>
        )}

        {/* Empty */}
        {plots.length === 0 && !adding && (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">🌱</div>
            <p className="font-bold text-[#1C241B] font-['Manrope'] text-sm">No plots yet</p>
            <p className="text-xs text-[#5C665A] font-['Manrope'] mt-1">Add your first plot to generate a crop calendar</p>
            <button onClick={() => setAdding(true)}
              className="mt-4 bg-[#166534] text-white text-sm font-bold font-['Manrope'] px-6 py-2.5 rounded-xl">
              Add Plot
            </button>
          </div>
        )}

        {/* Plot list */}
        {plots.length > 0 && (
          <div className="space-y-2">
            {plots.map((p) => {
              const done = p.tasks.filter((t) => t.done).length;
              const pctDone = p.tasks.length ? Math.round((done / p.tasks.length) * 100) : 0;
              return (
                <button key={p.id} onClick={() => setSelected(selected === p.id ? null : p.id)}
                  className={`w-full bg-white border rounded-2xl p-4 text-left transition-all ${selected === p.id ? "border-[#166534]" : "border-[#E6DFD1]"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1C241B] text-sm font-['Manrope']">{p.name}</span>
                      <span className="text-[10px] bg-[#F3EDE0] text-[#5C665A] font-semibold font-['Manrope'] px-2 py-0.5 rounded-lg">{p.crop}</span>
                    </div>
                    <span className="text-xs font-bold text-[#166534] font-['Manrope']">{pctDone}%</span>
                  </div>
                  <div className="h-1.5 bg-[#F3EDE0] rounded-full overflow-hidden">
                    <div className="h-full bg-[#166534] rounded-full transition-all" style={{ width: `${pctDone}%` }} />
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-[#9CA3AF] font-['Manrope']">{p.area ? `${p.area} acres` : ""} · Sown {new Date(p.sowDate).toLocaleDateString("en-IN")}</span>
                    <span className="text-[10px] text-[#9CA3AF] font-['Manrope']">{done}/{p.tasks.length} tasks</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Task calendar */}
        {selectedPlot && (
          <div className="bg-white border border-[#E6DFD1] rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#F3EDE0] flex items-center justify-between">
              <div>
                <h2 className="font-bold text-[#1C241B] text-sm font-['Manrope']">{selectedPlot.name} · Activity Calendar</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="h-1 w-16 bg-[#F3EDE0] rounded-full overflow-hidden">
                    <div className="h-full bg-[#166534] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-[10px] text-[#9CA3AF] font-['Manrope']">{doneTasks}/{totalTasks} done</span>
                </div>
              </div>
              <button onClick={() => deletePlot(selectedPlot.id)}
                className="text-xs text-[#DC2626] font-semibold font-['Manrope'] bg-[#FEF2F2] border border-[#FECACA] px-2.5 py-1 rounded-xl">
                Delete
              </button>
            </div>
            <div className="divide-y divide-[#F3EDE0]">
              {selectedPlot.tasks.map((task) => (
                <button key={task.id} onClick={() => toggleTask(selectedPlot.id, task.id)}
                  className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-[#F9F5EE] transition-colors">
                  <div className={`w-5 h-5 rounded-lg border-2 flex-shrink-0 flex items-center justify-center transition-all ${task.done ? "bg-[#166534] border-[#166534]" : "border-[#D1D5DB]"}`}>
                    {task.done && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-semibold font-['Manrope'] ${task.done ? "line-through text-[#9CA3AF]" : "text-[#1C241B]"}`}>{task.task}</div>
                    <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] mt-0.5">Day {task.day} · {task.dueDate}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
