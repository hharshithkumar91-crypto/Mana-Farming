import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const TRANSPORT_LISTINGS = [
  { id: 1, name: "Kisan Goods Carrier (1.5 Ton)", route: "Guntur · Tenali · Vijayawada · Hyderabad", type: "Mini Truck", rateHint: "Indicative ₹18–₹22 / km", verified: true },
  { id: 2, name: "Rayalaseema Agri Cold Van", route: "Kurnool · Anantapur · Bengaluru", type: "Refrigerated Van", rateHint: "Indicative ₹28–₹34 / km", verified: true },
  { id: 3, name: "Telangana Rythu Cold Storage", route: "Warangal Industrial Area (5,000 MT)", type: "Cold Storage & Godown", rateHint: "Ask for seasonal slab", verified: true },
  { id: 4, name: "Godavari Crate & Grading Centre", route: "Krishna · Nuzvid", type: "Packaging & Grading", rateHint: "Crates & export sorting", verified: false },
];

export default function Transport() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All");
  const [requests, setRequests] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_transport_requests")) || []; } catch { return []; }
  });
  const [form, setForm] = useState({ pickup: "", drop: "", loadKg: "", crop: "" });
  const [notice, setNotice] = useState("");

  const submitQuote = (e) => {
    e.preventDefault();
    if (!form.pickup.trim() || !form.drop.trim()) return;
    const next = [{ id: Date.now(), ...form, date: new Date().toLocaleDateString("en-IN"), status: "Enquiry logged (preview)" }, ...requests];
    setRequests(next);
    localStorage.setItem("mf_transport_requests", JSON.stringify(next));
    setForm({ pickup: "", drop: "", loadKg: "", crop: "" });
    setNotice("Transport quotation request saved. You can also message transport providers directly in Messages.");
  };

  const visible = TRANSPORT_LISTINGS.filter((t) => filter === "All" || t.type.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#F6FAF6] dark:bg-[#181818] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#212422]/95 backdrop-blur-md border-b border-[#DCE6DE] dark:border-[#2F3531]">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="button-xsm bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] text-[#15803D] dark:text-[#E9B94E] px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="heading-6 text-[#15803D] dark:text-white">Transport & Storage Network</h1>
              <p className="caption-5 text-[#636B66] dark:text-[#9CA3AF]">Farm pickup vehicles, cold storage & packaging centres</p>
            </div>
          </div>
          <button onClick={() => navigate("/messages")} className="bg-[#15803D] text-white button-xsm px-3 py-2 rounded-xl">
            Open Chat
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {["All", "Truck", "Cold", "Packaging"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`button-xsm px-3 py-2 rounded-xl border ${
                filter === f ? "bg-[#15803D] text-white border-[#15803D]" : "bg-white dark:bg-[#212422] border-[#DCE6DE] dark:border-[#2F3531]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((item) => (
            <article key={item.id} className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="caption-3 bg-[#ECF5EE] dark:bg-[#181818] text-[#15803D] dark:text-[#E9B94E] px-2.5 py-1 rounded-lg">{item.type}</span>
                <span className="caption-5 text-[#636B66]">{item.rateHint}</span>
              </div>
              <h2 className="title-3 font-semibold">{item.name}</h2>
              <p className="caption-2 text-[#636B66] dark:text-[#9CA3AF]">Service corridors: {item.route}</p>
              <button
                onClick={() => navigate("/messages", { state: { farmerName: item.name, productTitle: item.type } })}
                className="w-full bg-[#15803D] text-white button-sm py-2 rounded-xl mt-2"
              >
                Request Quote in Messages
              </button>
            </article>
          ))}
        </div>

        <section className="bg-white dark:bg-[#212422] border border-[#DCE6DE] dark:border-[#2F3531] rounded-2xl p-4 space-y-3">
          <h2 className="title-3 font-semibold">Post a Delivery Request</h2>
          {notice && <p className="caption-3 text-[#15803D] bg-[#ECF5EE] p-3 rounded-xl">{notice}</p>}
          <form onSubmit={submitQuote} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input required placeholder="Pickup village / mandi" value={form.pickup} onChange={(e) => setForm({ ...form, pickup: e.target.value })} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2 text-xs" />
            <input required placeholder="Drop market / buyer town" value={form.drop} onChange={(e) => setForm({ ...form, drop: e.target.value })} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2 text-xs" />
            <input placeholder="Load weight (kg / quintal)" value={form.loadKg} onChange={(e) => setForm({ ...form, loadKg: e.target.value })} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2 text-xs" />
            <button type="submit" className="bg-[#15803D] text-white button-sm rounded-xl py-2">Submit Request</button>
          </form>
          {requests.length > 0 && (
            <div className="pt-2 space-y-1.5">
              {requests.slice(0, 3).map((r) => (
                <div key={r.id} className="caption-5 bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl px-3 py-2 flex justify-between">
                  <span>{r.pickup} to {r.drop} ({r.loadKg || "Bulk"})</span>
                  <span className="font-semibold text-[#15803D]">{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
