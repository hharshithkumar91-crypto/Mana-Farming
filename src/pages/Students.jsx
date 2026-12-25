import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

const PROJECTS = [
  {
    id: "drip-moisture",
    title: "Low-Cost Soil Moisture & Drip Alert Kit",
    track: "Agri-Tech & IoT",
    level: "B.Tech / Polytechnic",
    summary: "Measure root-zone moisture with capacitive probes and compare water savings in chilli or vegetable plots.",
    steps: ["Calibrate probe in dry vs field-capacity local soil", "Compare drip runtime against open-furrow block", "Log weekly moisture & yield difference"],
  },
  {
    id: "leaf-dataset",
    title: "Andhra & Telangana Field Crop Photo Benchmark",
    track: "AI & Crop Vision",
    level: "B.Sc Agri / CS Students",
    summary: "Collect expert-verified daylight photos (with glare/blur metadata) for Chilli, Cotton, and Paddy leaf health.",
    steps: ["Capture natural-light leaves with farmer consent", "Tag district, crop stage & KVK officer confirmation", "Benchmark false positives vs outdoor background clutter"],
  },
  {
    id: "millet-storage",
    title: "Zero-Chemical Triple-Layer Hermetic Seed Storage",
    track: "Post-Harvest & Agronomy",
    level: "Agri Students & FPOs",
    summary: "Measure germination rate & weevil damage over 90 days across PICS/hermetic bags vs traditional gunny sacks.",
    steps: ["Dry paddy/groundnut seeds below 9% moisture", "Weigh & seal 2 test bags per farm", "Test 100-seed germination at Day 30, 60, and 90"],
  },
];

export default function Students() {
  const navigate = useNavigate();
  const isAuth = Boolean(api.isConfigured() && localStorage.getItem("mf_token"));
  const [notes, setNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_student_notes")) || []; } catch { return []; }
  });
  const [form, setForm] = useState({ title: "", observation: "", crop: "Paddy", institution: "" });
  const [syncMsg, setSyncMsg] = useState("");

  useEffect(() => {
    if (!api.isConfigured()) return;
    api.getResearchNotes()
      .then((res) => {
        if (Array.isArray(res?.notes) && res.notes.length > 0) {
          setNotes(res.notes);
        }
      })
      .catch(() => {});
  }, []);

  const addObservation = async () => {
    setSyncMsg("");
    if (form.title.trim().length < 4 || form.observation.trim().length < 10) {
      return setSyncMsg("Enter a title (4+ chars) and observation (10+ chars).");
    }
    if (isAuth) {
      try {
        const res = await api.createResearchNote({
          title: form.title.trim(),
          crop: form.crop.trim() || "Paddy",
          institution: form.institution.trim() || "Student Field Trial",
          observation: form.observation.trim(),
        });
        setNotes((prev) => [res.note, ...prev]);
        setForm({ title: "", observation: "", crop: "Paddy", institution: "" });
        return setSyncMsg("Published to Mana Research Collaboration.");
      } catch (err) {
        return setSyncMsg(err?.message || "Could not publish to server.");
      }
    }
    const next = [{ id: Date.now(), ...form, date: new Date().toLocaleDateString("en-IN") }, ...notes];
    setNotes(next);
    localStorage.setItem("mf_student_notes", JSON.stringify(next));
    setForm({ title: "", observation: "", crop: "Paddy", institution: "" });
    setSyncMsg("Saved locally. Sign in to share with the research community.");
  };

  return (
    <div className="min-h-screen bg-[#F6FAF6] dark:bg-[#181818] pb-24">
      <header className="bg-white dark:bg-[#212422] border-b border-[#DCE6DE] dark:border-[#2F3531] sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-xs font-bold text-[#15803D] dark:text-[#86EFAC] bg-[#ECF5EE] dark:bg-[#18291F] px-2.5 py-1.5 rounded-lg">
              ← Home
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-[#1C241B] dark:text-white font-heading">Student Innovation Hub</h1>
              <p className="text-xs text-[#636B66] dark:text-[#9CA3AF]">విద్యార్థులు & పరిశోధన · Practical field projects & study guides</p>
            </div>
          </div>
          <button onClick={() => navigate("/research")} className="text-xs font-bold text-[#15803D] bg-[#ECF5EE] px-3 py-2 rounded-xl">
            ICAR Library →
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 space-y-5">
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3.5 text-xs text-[#92400E]">
          <strong>Educational Resource:</strong> Starter project blueprints and observation logs for students and young farmers. Formal college credits or internships require approval from your institution or partner organisation.
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PROJECTS.map((p) => (
            <div key={p.id} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#ECF5EE] text-[#15803D]">{p.track}</span>
                <span className="text-[10px] text-[#6B7280] font-semibold">{p.level}</span>
              </div>
              <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-white">{p.title}</h2>
              <p className="text-xs text-[#636B66] dark:text-[#9CA3AF] leading-relaxed">{p.summary}</p>
              <ul className="space-y-1 text-[11px] text-[#374151] dark:text-[#D1D5DB] pt-1">
                {p.steps.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#1A1A1A] dark:text-white">
              Mana Research Collaboration & Field Trial Notebook
            </h3>
            {syncMsg && <span className="text-[11px] font-bold text-[#15803D]">{syncMsg}</span>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Experiment / Trial Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2 text-xs outline-none"
            />
            <input
              type="text"
              placeholder="Crop"
              value={form.crop}
              onChange={(e) => setForm({ ...form, crop: e.target.value })}
              className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2 text-xs outline-none"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Record field observations, moisture %, pest count, or germination rate..."
            value={form.observation}
            onChange={(e) => setForm({ ...form, observation: e.target.value })}
            className="w-full bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2 text-xs outline-none"
          />
          <button onClick={addObservation} className="bg-[#15803D] text-white text-xs font-bold px-4 py-2.5 rounded-xl">
            Save Observation Note
          </button>

          {notes.length > 0 && (
            <div className="space-y-2 pt-2">
              {notes.map((n) => (
                <div key={n._id || n.id} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl p-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{n.title} ({n.crop})</span>
                    <span className="text-[10px] text-[#6B7280]">
                      {n.date || (n.createdAt ? new Date(n.createdAt).toLocaleDateString("en-IN") : "")}
                    </span>
                  </div>
                  <p className="text-xs text-[#636B66] dark:text-[#9CA3AF] mt-1">{n.observation}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
