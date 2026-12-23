import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";

const PREVIEW_THREADS = [
  {
    _id: "prev-1",
    role: "Farmer",
    participants: [{ _id: "u1", name: "Raju Reddy (Guntur)", role: "Farmer", district: "Guntur" }],
    productTitle: "Fresh Vine Tomatoes",
    lastMessage: "Yes, 120 kg Grade A tomatoes are harvested this morning.",
    unread: 1,
    messages: [
      { _id: "m1", senderName: "Raju Reddy", mine: false, body: "Namaskaram! Fresh vine tomatoes are available in crates from tomorrow 7 AM.", createdAt: new Date(Date.now() - 3600 * 1000).toISOString() },
      { _id: "m2", senderName: "You", mine: true, body: "What is the bulk price for 50 kg delivery to Tenali?", createdAt: new Date(Date.now() - 1800 * 1000).toISOString() },
      { _id: "m3", senderName: "Raju Reddy", mine: false, body: "Yes, 120 kg Grade A tomatoes are harvested this morning. ₹30 per kg for 20+ kg.", createdAt: new Date(Date.now() - 900 * 1000).toISOString() },
    ],
  },
  {
    _id: "prev-2",
    role: "Buyer",
    participants: [{ _id: "u2", name: "Sri Lakshmi Mills (Kurnool)", role: "Wholesale Buyer", district: "Kurnool" }],
    productTitle: "Aged Basmati Rice",
    lastMessage: "Share moisture report for your 10 quintal lot.",
    unread: 0,
    messages: [
      { _id: "m4", senderName: "Sri Lakshmi Mills", mine: false, body: "Share moisture report for your 10 quintal lot before dispatch.", createdAt: new Date(Date.now() - 7200 * 1000).toISOString() },
    ],
  },
  {
    _id: "prev-3",
    role: "Transport",
    participants: [{ _id: "u3", name: "Kisan Goods Transport", role: "Logistics", district: "Vijayawada" }],
    productTitle: "Mini Truck 1.5 Ton",
    lastMessage: "Pickup slot open tomorrow 6 AM Guntur to Hyderabad.",
    unread: 0,
    messages: [
      { _id: "m5", senderName: "Kisan Goods Transport", mine: false, body: "Pickup slot open tomorrow 6 AM Guntur to Hyderabad. Share crate count for quote.", createdAt: new Date(Date.now() - 14400 * 1000).toISOString() },
    ],
  },
];

export default function Messages() {
  const navigate = useNavigate();
  const routeState = useLocation().state;
  const isBackendMode = api.isConfigured() && Boolean(localStorage.getItem("mf_token"));

  const [filterRole, setFilterRole] = useState("All");
  const [conversations, setConversations] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mf_preview_chats"));
      return saved && saved.length > 0 ? saved : PREVIEW_THREADS;
    } catch { return PREVIEW_THREADS; }
  });
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadConversations = async () => {
    if (!isBackendMode) {
      if (routeState?.farmerName) {
        const existing = conversations.find((c) => c.participants?.[0]?.name === routeState.farmerName);
        if (existing) {
          setActive(existing);
          setMessages(existing.messages || []);
        } else {
          const created = {
            _id: `prev-${Date.now()}`,
            role: "Farmer",
            participants: [{ _id: `u-${Date.now()}`, name: routeState.farmerName, role: "Farmer" }],
            productTitle: routeState.productTitle || "Product Enquiry",
            lastMessage: "Started product enquiry",
            messages: [],
          };
          const next = [created, ...conversations];
          setConversations(next);
          localStorage.setItem("mf_preview_chats", JSON.stringify(next));
          setActive(created);
          setMessages([]);
        }
      } else if (!active && conversations.length > 0) {
        setActive(conversations[0]);
        setMessages(conversations[0].messages || []);
      }
      return;
    }

    try {
      const data = await api.getConversations();
      setConversations(data.conversations || []);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => { loadConversations(); }, []);

  const openConversation = async (conversation) => {
    setActive(conversation);
    setError("");
    if (!isBackendMode) {
      setMessages(conversation.messages || []);
      return;
    }
    setMessages([]);
    try {
      const data = await api.getMessages(conversation._id);
      setMessages(data.messages || []);
    } catch (e) {
      setError(e.message);
    }
  };

  const send = async (e) => {
    e.preventDefault();
    if (!active || !draft.trim() || busy) return;
    if (active.blocked) return setError("Messaging is blocked for this conversation.");

    const text = draft.trim();
    if (!isBackendMode) {
      const msg = { _id: `m-${Date.now()}`, senderName: "You", mine: true, body: text, createdAt: new Date().toISOString() };
      const updatedMsgs = [...messages, msg];
      setMessages(updatedMsgs);
      const nextConvs = conversations.map((c) =>
        c._id === active._id ? { ...c, lastMessage: text, messages: updatedMsgs } : c
      );
      setConversations(nextConvs);
      localStorage.setItem("mf_preview_chats", JSON.stringify(nextConvs));
      setDraft("");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const data = await api.sendMessage(active._id, text);
      setMessages((current) => [...current, data.message]);
      setDraft("");
      await loadConversations();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const block = async () => {
    if (!active) return;
    if (!isBackendMode) {
      const nextConvs = conversations.map((c) => (c._id === active._id ? { ...c, blocked: true } : c));
      setConversations(nextConvs);
      localStorage.setItem("mf_preview_chats", JSON.stringify(nextConvs));
      setActive({ ...active, blocked: true });
      setError("Conversation blocked locally.");
      return;
    }
    try {
      await api.blockConversation(active._id);
      setError("Messaging has been blocked for this conversation.");
    } catch (e) {
      setError(e.message);
    }
  };

  const profileId = (() => {
    try { return JSON.parse(localStorage.getItem("mf_profile") || "{}")._id || ""; } catch { return ""; }
  })();
  const visibleConvs = conversations.filter((c) => filterRole === "All" || c.role === filterRole);
  const getOtherParticipant = (c) =>
    (c?.participants || []).find((p) => String(p._id) !== String(profileId)) || c?.participants?.[0];

  return (
    <div className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E]">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="button-xsm bg-[#F2F5F0] dark:bg-[#232F27] border border-[#DCE4D9] dark:border-[#2A362E] text-[#1E3D26] dark:text-[#E9B94E] px-3 py-1.5 rounded-xl">
              ← Home
            </button>
            <div>
              <h1 className="heading-6 text-[#1E3D26] dark:text-white">Farmer & Buyer Messages</h1>
              <p className="caption-5 text-[#5B6B61] dark:text-[#9CA3AF]">
                {isBackendMode ? "Connected to authenticated backend messaging" : "Preview conversations (sign in with backend for multi-user sync)"}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {["All", "Farmer", "Buyer", "Transport"].map((r) => (
              <button
                key={r}
                onClick={() => setFilterRole(r)}
                className={`button-xsm px-2.5 py-1.5 rounded-xl border transition-colors duration-300 ${
                  filterRole === r ? "bg-[#1E3D26] text-white border-[#1E3D26]" : "bg-white dark:bg-[#141A16] border-[#E5E0D4] dark:border-[#2A362E]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-4 grid md:grid-cols-[290px_1fr] gap-4">
        <section className="bg-white dark:bg-[#1C241F] rounded-2xl border border-[#E5E0D4] dark:border-[#2A362E] p-3 space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="title-4 font-semibold">Conversations</h2>
            <button onClick={loadConversations} className="caption-3 text-[#1E3D26] dark:text-[#E9B94E]">Refresh</button>
          </div>
          {visibleConvs.length === 0 && (
            <p className="caption-5 text-[#5B6B61] py-6 text-center">No conversations yet. Tap Contact Farmer on any product.</p>
          )}
          <div className="space-y-2">
            {visibleConvs.map((c) => {
              const other = getOtherParticipant(c);
              return (
                <button
                  key={c._id}
                  onClick={() => openConversation(c)}
                  className={`w-full text-left rounded-xl p-3 border transition-colors duration-300 ${
                    active?._id === c._id
                      ? "border-[#1E3D26] bg-[#F2F5F0] dark:bg-[#232F27]"
                      : "border-[#E5E0D4] dark:border-[#2A362E]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="body-4 truncate">{other?.name || "Farmer / Buyer"}</span>
                    {c.role && <span className="caption-5 bg-[#ECF5EE] dark:bg-[#141A16] text-[#15803D] dark:text-[#E9B94E] px-2 py-0.5 rounded-md">{c.role}</span>}
                  </div>
                  {(c.productTitle || c.product?.title) && <p className="caption-5 text-[#15803D] dark:text-[#E9B94E] mt-0.5">{c.productTitle || c.product?.title}</p>}
                  <p className="caption-5 text-[#5B6B61] dark:text-[#9CA3AF] truncate mt-1">{c.lastMessage || "Start messaging"}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white dark:bg-[#1C241F] rounded-2xl border border-[#E5E0D4] dark:border-[#2A362E] min-h-[430px] flex flex-col p-4">
          {active ? (
            <>
              <div className="flex justify-between items-center border-b border-[#E5E0D4] dark:border-[#2A362E] pb-3">
                <div>
                  <h2 className="title-4 font-semibold">{getOtherParticipant(active)?.name || "Conversation"}</h2>
                  {(active.productTitle || active.product?.title) && <p className="caption-5 text-[#5B6B61]">{active.productTitle || active.product?.title}</p>}
                </div>
                <button onClick={block} className="caption-3 text-red-600 border border-red-200 px-2.5 py-1 rounded-lg">
                  {active.blocked ? "Blocked" : "Block & Report"}
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-3 space-y-2.5 max-h-[460px]">
                {messages.length === 0 ? (
                  <p className="caption-2 text-[#5B6B61] text-center py-10">Send a greeting or price enquiry below.</p>
                ) : (
                  messages.map((m) => {
                    const isMine = typeof m.mine === "boolean"
                      ? m.mine
                      : Boolean(profileId && String(m.sender?._id || m.sender) === String(profileId));
                    return (
                      <div key={m._id} className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                        <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
                          isMine
                            ? "bg-[#1E3D26] text-white"
                            : "bg-[#FAF8F2] dark:bg-[#141A16] border border-[#E5E0D4] dark:border-[#2A362E]"
                        }`}>
                          <p>{m.body}</p>
                          <time className={`block text-[10px] mt-1 ${isMine ? "text-[#DCFCE7]" : "text-[#5B6B61]"}`}>
                            {new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          </time>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={send} className="flex gap-2 pt-2 border-t border-[#E5E0D4] dark:border-[#2A362E]">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={2000}
                  disabled={active.blocked}
                  placeholder={active.blocked ? "Messaging disabled" : "Ask about price, harvest date, transport..."}
                  className="min-w-0 flex-1 bg-[#FAF8F2] dark:bg-[#141A16] border border-[#DDD7C8] dark:border-[#2A362E] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#1E3D26]"
                />
                <button
                  disabled={busy || !draft.trim() || active.blocked}
                  className="bg-[#1E3D26] text-white rounded-xl px-4 button-sm disabled:opacity-50 active:scale-[0.98]"
                >
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center body-6 text-[#5B6B61]">
              Select a conversation to view messages.
            </div>
          )}
        </section>

        {error && (
          <p role="alert" className="md:col-span-2 caption-3 text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            {error}
          </p>
        )}
      </main>
    </div>
  );
}
