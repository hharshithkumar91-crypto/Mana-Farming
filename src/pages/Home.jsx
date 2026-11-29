import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageWrap, Reveal } from "../components/Motion.jsx";

const INITIAL_POSTS = [
  {
    id: 1,
    farmer: "Ramesh Reddy",
    role: "Verified Farmer",
    location: "Guntur, AP",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=75",
    img: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=700&h=460&fit=crop&q=80",
    text: "Harvested 20 quintals of Guntur Chilli this season. Best yield in 3 years using drip irrigation and neem oil spray at 45-day intervals. Now listed directly on Mana Market!",
    tag: "Chilli Harvest",
    likes: 234,
    comments: [
      { id: 101, author: "Suresh Kumar", text: "Great yield anna! Which drip spacing did you use?" },
      { id: 102, author: "KVK Guntur", text: "Well managed! Neem oil at 45 days is very effective." },
    ],
    time: "2h ago",
    verified: true,
  },
  {
    id: 2,
    farmer: "Dr. Kavitha Rao",
    role: "Agri Expert",
    location: "ICAR · Hyderabad",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&h=120&fit=crop&q=75",
    img: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=700&h=460&fit=crop&q=80",
    text: "Kharif tip: Before transplanting paddy seedlings, treat roots with Pseudomonas fluorescens (10g/litre) for 30 minutes to prevent early leaf blight and sheath rot.",
    tag: "Expert Advice",
    likes: 418,
    comments: [
      { id: 103, author: "Lakshmi Devi", text: "Thank you madam, very helpful for our Warangal plot." },
    ],
    time: "4h ago",
    verified: true,
  },
  {
    id: 3,
    farmer: "Lakshmi Devi",
    role: "Organic Grower",
    location: "Warangal, TS",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&h=120&fit=crop&q=75",
    img: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=700&h=460&fit=crop&q=80",
    text: "First batch of 100% pesticide-free organic tomatoes harvested this morning from our 2-acre polyhouse. Fresh stock available at ₹35/kg in Mana Market.",
    tag: "Organic Produce",
    likes: 189,
    comments: [],
    time: "6h ago",
    verified: true,
  },
  {
    id: 4,
    farmer: "Suresh Kumar",
    role: "Cotton Farmer",
    location: "Kurnool, AP",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&q=75",
    img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=700&h=460&fit=crop&q=80",
    text: "Cotton prices at Kurnool mandi reached ₹6,850/quintal today. Good time to compare buyers before selling your stored produce.",
    tag: "Mandi Update",
    likes: 312,
    comments: [],
    time: "9h ago",
    verified: false,
  },
];

const QUICK_TOOLS = [
  { label: "Shop", path: "/market", bg: "#E9F2EC", color: "#1B4332", icon: "🛒" },
  { label: "Mandi", path: "/mandi", bg: "#FEF3C7", color: "#B7791F", icon: "📊" },
  { label: "Doctor", path: "/scan", bg: "#E9F2EC", color: "#1B4332", icon: "🔬" },
  { label: "Advisor", path: "/advisor", bg: "#E9F2EC", color: "#1B4332", icon: "🌱" },
  { label: "Profit", path: "/profit", bg: "#FEF3C7", color: "#B7791F", icon: "💰" },
  { label: "My Farm", path: "/farm", bg: "#E9F2EC", color: "#1B4332", icon: "🗓️" },
  { label: "Schemes", path: "/schemes", bg: "#E9F2EC", color: "#1B4332", icon: "🏛️" },
];

const PRESET_PHOTOS = [
  { label: "Green Field", url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=700&h=460&fit=crop&q=80" },
  { label: "Tomatoes", url: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=700&h=460&fit=crop&q=80" },
  { label: "Rice Harvest", url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&h=460&fit=crop&q=80" },
];

export default function Home() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_feed_posts")) || INITIAL_POSTS; } catch { return INITIAL_POSTS; }
  });
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const [following, setFollowing] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [commentInput, setCommentInput] = useState({});
  const [createOpen, setCreateOpen] = useState(false);
  const [newPost, setNewPost] = useState({ text: "", tag: "Farm Update", img: PRESET_PHOTOS[0].url });
  const [toast, setToast] = useState("");

  const cartCount = (() => {
    try {
      const c = JSON.parse(localStorage.getItem("mf_cart")) || {};
      return Object.values(c).reduce((a, b) => a + b, 0);
    } catch { return 0; }
  })();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const toggleLike = (id) => setLiked((l) => ({ ...l, [id]: !l[id] }));
  const toggleSave = (id) => {
    setSaved((s) => {
      const next = !s[id];
      showToast(next ? "Post saved to bookmarks" : "Removed from saved");
      return { ...s, [id]: next };
    });
  };
  const toggleFollow = (farmer) => {
    setFollowing((f) => {
      const next = !f[farmer];
      showToast(next ? `Following ${farmer}` : `Unfollowed ${farmer}`);
      return { ...f, [farmer]: next };
    });
  };

  const addComment = (postId) => {
    const text = (commentInput[postId] || "").trim();
    if (!text) return;
    const profile = (() => { try { return JSON.parse(localStorage.getItem("mf_profile")) || {}; } catch { return {}; } })();
    const author = profile.name || "You";
    const nextPosts = posts.map((p) =>
      p.id === postId
        ? { ...p, comments: [...(p.comments || []), { id: Date.now(), author, text }] }
        : p
    );
    setPosts(nextPosts);
    localStorage.setItem("mf_feed_posts", JSON.stringify(nextPosts));
    setCommentInput((c) => ({ ...c, [postId]: "" }));
  };

  const handleCreatePost = () => {
    if (!newPost.text.trim()) return;
    const profile = (() => { try { return JSON.parse(localStorage.getItem("mf_profile")) || {}; } catch { return {}; } })();
    const created = {
      id: Date.now(),
      farmer: profile.name || "Mana Farmer",
      role: profile.role === "expert" ? "Agri Expert" : "Farmer",
      location: profile.district ? `${profile.district}` : "Andhra Pradesh",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=75",
      img: newPost.img || PRESET_PHOTOS[0].url,
      text: newPost.text.trim(),
      tag: newPost.tag || "Farm Update",
      likes: 1,
      comments: [],
      time: "Just now",
      verified: true,
    };
    const next = [created, ...posts];
    setPosts(next);
    localStorage.setItem("mf_feed_posts", JSON.stringify(next));
    setNewPost({ text: "", tag: "Farm Update", img: PRESET_PHOTOS[0].url });
    setCreateOpen(false);
    showToast("Post published to feed!");
  };

  const handleShare = (post) => {
    if (navigator.share) {
      navigator.share({ title: `Mana Farming - ${post.farmer}`, text: post.text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${post.farmer}: ${post.text}`).catch(() => {});
    }
    showToast("Post link copied!");
  };

  return (
    <PageWrap className="min-h-screen bg-[#FEFDF8] pb-24">
      {/* Sticky Brand Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E8E2D6]">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={`${import.meta.env.BASE_URL}plant.svg`} alt="MF Logo" className="w-9 h-9 rounded-xl shadow-sm" />
            <div>
              <h1 className="text-sm font-extrabold text-[#1B4332] font-heading tracking-tight leading-none">
                MANA FARMING
              </h1>
              <p className="text-[9px] text-[#6B7280] font-body tracking-widest uppercase mt-0.5">
                Grow Together · Trade Smarter
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCreateOpen(true)}
              className="bg-[#1B4332] text-white text-xs font-bold font-heading px-3 py-2 rounded-xl flex items-center gap-1 active:scale-95 transition-transform"
            >
              <span>+</span> Post
            </button>
            <button
              onClick={() => navigate("/market")}
              aria-label="Open Market Cart"
              className="relative w-9 h-9 bg-[#F7F4ED] border border-[#E8E2D6] rounded-xl flex items-center justify-center"
            >
              <svg className="w-4 h-4 text-[#1B4332]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#B7791F] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#1B4332] text-white text-xs font-semibold font-heading px-4 py-2 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      <div className="max-w-md mx-auto">
        {/* Quick Smart Agri & Market Strip */}
        <div className="px-4 pt-3 pb-2">
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {QUICK_TOOLS.map((tool) => (
              <button
                key={tool.label}
                onClick={() => navigate(tool.path)}
                className="flex-shrink-0 flex flex-col items-center gap-1 bg-white border border-[#E8E2D6] rounded-2xl px-3 py-2 min-w-[66px] active:scale-95 transition-transform"
              >
                <span className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ backgroundColor: tool.bg }}>
                  {tool.icon}
                </span>
                <span className="text-[10px] font-semibold text-[#374151] font-body">{tool.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compact Market Highlight Banner */}
        <div className="px-4 py-2">
          <div
            onClick={() => navigate("/market")}
            role="button"
            tabIndex={0}
            className="bg-[#1B4332] text-white rounded-2xl p-4 flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div>
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#D4A843] font-heading">
                Amazon-Style Agri Store
              </span>
              <h2 className="text-base font-serif mt-0.5">Buy & Sell Farm Produce Directly</h2>
              <p className="text-[11px] text-[#D1E7D8] font-body mt-0.5">
                Verified sellers · Star ratings · Live stock & tracking
              </p>
            </div>
            <span className="bg-white text-[#1B4332] text-xs font-bold font-heading px-3 py-2 rounded-xl flex-shrink-0 ml-2">
              Shop →
            </span>
          </div>
        </div>

        {/* Community Feed Header */}
        <div className="px-4 pt-3 pb-2 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1A1A1A] font-heading">Farmer Community Feed</h2>
            <p className="text-[11px] text-[#6B7280] font-body">Harvest updates, crop tips & local market news</p>
          </div>
          <button
            onClick={() => setCreateOpen(true)}
            className="text-xs font-semibold text-[#1B4332] font-heading"
          >
            Share update
          </button>
        </div>

        {/* Clean Instagram-Style Photo + Text Feed (No Stories, No Reels) */}
        <div className="space-y-4 pb-4">
          {posts.map((post) => (
            <Reveal key={post.id}>
              <article className="bg-white border-y sm:border sm:rounded-2xl sm:mx-4 border-[#E8E2D6] overflow-hidden">
                {/* Post Author Row */}
                <div className="px-4 py-3 flex items-center gap-3">
                  <img
                    src={post.avatar}
                    alt={post.farmer}
                    className="w-10 h-10 rounded-full object-cover border border-[#E8E2D6]"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#1A1A1A] font-heading truncate">{post.farmer}</span>
                      {post.verified && (
                        <svg className="w-3.5 h-3.5 text-[#2D6A4F] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                      <span className="text-[10px] font-semibold text-[#2D6A4F] bg-[#E9F2EC] px-1.5 py-0.5 rounded-md">
                        {post.role}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6B7280] font-body">
                      {post.location} · {post.time}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleFollow(post.farmer)}
                    className={`text-xs font-bold font-heading px-3 py-1.5 rounded-xl border transition-all ${
                      following[post.farmer]
                        ? "bg-[#E9F2EC] text-[#1B4332] border-[#D1E7D8]"
                        : "bg-white text-[#1B4332] border-[#1B4332]"
                    }`}
                  >
                    {following[post.farmer] ? "Following" : "Follow"}
                  </button>
                </div>

                {/* Post Photo */}
                <div className="relative">
                  <img
                    src={post.img}
                    alt={post.tag || "Farm post"}
                    className="w-full aspect-[4/3] object-cover"
                    loading="lazy"
                  />
                  {post.tag && (
                    <span className="absolute bottom-3 left-3 bg-black/65 backdrop-blur-sm text-white text-[10px] font-semibold font-heading px-2.5 py-1 rounded-lg">
                      {post.tag}
                    </span>
                  )}
                </div>

                {/* Like, Comment, Share, Save Row */}
                <div className="px-4 py-2.5 flex items-center gap-5">
                  <button
                    onClick={() => toggleLike(post.id)}
                    className="flex items-center gap-1.5 active:scale-90 transition-transform"
                  >
                    {liked[post.id] ? (
                      <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-[#374151]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                      </svg>
                    )}
                    <span className="text-xs font-semibold text-[#1A1A1A] font-body">
                      {(liked[post.id] ? post.likes + 1 : post.likes).toLocaleString()}
                    </span>
                  </button>

                  <button
                    onClick={() => setOpenComments((c) => ({ ...c, [post.id]: !c[post.id] }))}
                    className="flex items-center gap-1.5"
                  >
                    <svg className="w-5 h-5 text-[#374151]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
                    </svg>
                    <span className="text-xs font-semibold text-[#1A1A1A] font-body">
                      {(post.comments || []).length}
                    </span>
                  </button>

                  <button onClick={() => handleShare(post)} aria-label="Share post">
                    <svg className="w-5 h-5 text-[#374151]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
                    </svg>
                  </button>

                  <div className="flex-1" />

                  <button onClick={() => toggleSave(post.id)} aria-label="Save post">
                    <svg
                      className={`w-5 h-5 ${saved[post.id] ? "text-[#B7791F]" : "text-[#374151]"}`}
                      fill={saved[post.id] ? "currentColor" : "none"}
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                    </svg>
                  </button>
                </div>

                {/* Caption */}
                <div className="px-4 pb-3">
                  <p className="text-xs text-[#1A1A1A] font-body leading-relaxed">
                    <span className="font-bold font-heading">{post.farmer}</span>{" "}
                    {post.text}
                  </p>
                </div>

                {/* Expandable Comments */}
                {openComments[post.id] && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#F7F4ED] bg-[#FEFDF8] space-y-2">
                    {(post.comments || []).length === 0 ? (
                      <p className="text-[11px] text-[#9CA3AF] font-body">No comments yet. Be the first to reply!</p>
                    ) : (
                      post.comments.map((c) => (
                        <div key={c.id} className="text-xs font-body">
                          <span className="font-bold text-[#1A1A1A] font-heading">{c.author}: </span>
                          <span className="text-[#374151]">{c.text}</span>
                        </div>
                      ))
                    )}
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Write a comment..."
                        value={commentInput[post.id] || ""}
                        onChange={(e) => setCommentInput((ci) => ({ ...ci, [post.id]: e.target.value }))}
                        onKeyDown={(e) => e.key === "Enter" && addComment(post.id)}
                        className="flex-1 bg-white border border-[#E8E2D6] rounded-xl px-3 py-1.5 text-xs font-body outline-none focus:border-[#1B4332]"
                      />
                      <button
                        onClick={() => addComment(post.id)}
                        className="bg-[#1B4332] text-white text-xs font-bold font-heading px-3 py-1.5 rounded-xl"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Create Post Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setCreateOpen(false)} />
          <div className="relative bg-white rounded-t-3xl sm:rounded-3xl p-5 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1A1A1A] font-heading">Create Community Post</h2>
              <button onClick={() => setCreateOpen(false)} className="text-[#9CA3AF] text-xl">✕</button>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Choose Photo</label>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_PHOTOS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setNewPost((n) => ({ ...n, img: p.url }))}
                    className={`rounded-xl overflow-hidden border-2 transition-all ${
                      newPost.img === p.url ? "border-[#1B4332]" : "border-transparent"
                    }`}
                  >
                    <img src={p.url} alt={p.label} className="w-full h-16 object-cover" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Topic Tag</label>
              <select
                value={newPost.tag}
                onChange={(e) => setNewPost((n) => ({ ...n, tag: e.target.value }))}
                className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2 text-xs font-body outline-none"
              >
                {["Farm Update", "Harvest", "Crop Tip", "Mandi Update", "Organic Produce"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">What's happening on your farm?</label>
              <textarea
                rows={3}
                placeholder="Share harvest yield, crop advice, or local mandi rates..."
                value={newPost.text}
                onChange={(e) => setNewPost((n) => ({ ...n, text: e.target.value }))}
                className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2.5 text-sm font-body outline-none focus:border-[#1B4332] resize-none"
              />
            </div>
            <button
              onClick={handleCreatePost}
              className="w-full bg-[#1B4332] text-white font-bold font-heading py-3 rounded-xl text-sm active:scale-[0.98] transition-transform"
            >
              Publish Post
            </button>
          </div>
        </div>
      )}
    </PageWrap>
  );
}
