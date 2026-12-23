import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PageWrap } from "../components/Motion.jsx";
import { CATEGORIES, DEFAULT_LISTINGS } from "../data/products.js";
import { getProductImageFallback } from "../utils/productImages.js";
import { api } from "../api.js";

const PRESET_PRODUCT_IMGS = [
  { label: "Tomatoes", url: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&h=400&fit=crop&q=80" },
  { label: "Rice / Grain", url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&h=400&fit=crop&q=80" },
  { label: "Seeds", url: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=500&h=400&fit=crop&q=80" },
  { label: "Spices", url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&h=400&fit=crop&q=80" },
];

const ORDER_STEPS = ["Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered"];

export default function Sell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState("add"); // add | inventory | orders
  const [listings, setListings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mf_listings"));
      return saved && saved.length > 0 ? saved : DEFAULT_LISTINGS;
    } catch { return DEFAULT_LISTINGS; }
  });
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_orders")) || []; } catch { return []; }
  });

  useEffect(() => {
    if (!api.isConfigured() || !localStorage.getItem("mf_token")) return;
    let active = true;
    api.getMyProducts().then(({ products = [] }) => {
      if (!active) return;
      const mapped = products.map((p) => ({
        id: p._id, title: p.title, seller: "My Farm", location: p.location,
        price: p.price, unit: p.unit, stock: p.stock, category: p.category,
        img: p.imageUrl, description: p.description, minOrder: p.minOrder, status: p.status || "active",
      }));
      setListings(mapped);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const [form, setForm] = useState(() => {
    const prefill = location.state?.prefill || {};
    return {
      title: prefill.title || "",
      price: "",
      mrp: "",
      unit: "kg",
      minOrder: "1",
      stock: prefill.stock || "200",
      category: "Vegetables",
      seller: "My Farm Store",
      location: "Guntur, AP",
      description: prefill.description || "",
      img: PRESET_PRODUCT_IMGS[0].url,
    };
  });
  const [toast, setToast] = useState("");
  const [photoError, setPhotoError] = useState("");

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Choose a JPG, PNG or WebP photo.");
      event.target.value = "";
      return;
    }
    if (file.size > 350 * 1024) {
      setPhotoError("Choose a photo smaller than 350 KB for a local draft.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((current) => ({ ...current, img: reader.result }));
      }
    };
    reader.onerror = () => setPhotoError("We could not read that photo. Please try another one.");
    reader.readAsDataURL(file);
  };

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500); };

  const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);

  const handlePublish = async () => {
    if (!form.title.trim() || !form.price) return notify("Enter product name and price");

    if (api.isConfigured() && localStorage.getItem("mf_token")) {
      if (form.img.startsWith("data:")) {
        return notify("Photo uploads are not connected to the live server yet. Use a public photo URL or save a local draft.");
      }
      try {
        const { product } = await api.createProduct({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          price: Number(form.price),
          unit: form.unit,
          stock: Number(form.stock),
          minOrder: Number(form.minOrder),
          imageUrl: form.img,
          location: form.location.trim(),
        });
        const newListing = {
          id: product._id, title: product.title, seller: "My Farm", location: product.location,
          price: product.price, unit: product.unit, stock: product.stock, category: product.category,
          img: product.imageUrl, minOrder: product.minOrder, description: product.description, reviews: [], rating: 0, reviewsCount: 0,
        };
        const next = [newListing, ...listings];
        setListings(next);
        setForm({ ...form, title: "", price: "", mrp: "", description: "" });
        setTab("inventory");
        return notify("Your listing was submitted to the connected server.");
      } catch (err) {
        return notify(err.message || "Unable to publish product");
      }
    }

    const newListing = {
      id: Date.now(),
      title: form.title.trim(),
      seller: form.seller.trim() || "My Farm Store",
      location: form.location.trim() || "AP/TS",
      verified: false,
      price: parseFloat(form.price),
      mrp: 0,
      unit: form.unit,
      minOrder: parseInt(form.minOrder) || 1,
      stock: parseInt(form.stock) || 100,
      category: form.category,
      rating: null,
      reviewsCount: 0,
      sampleListing: true,
      delivery: "In 1–2 days",
      img: form.img,
      description: form.description.trim() || "Fresh farm produce listed in preview mode.",
      reviews: [],
    };
    const next = [newListing, ...listings];
    setListings(next);
    localStorage.setItem("mf_listings", JSON.stringify(next));
    setForm({ ...form, title: "", price: "", mrp: "", description: "" });
    setTab("inventory");
    notify("Saved on this device as a draft preview. It is not visible to other buyers.");
  };

  const updateStock = async (id, delta) => {
    const item = listings.find((l) => l.id === id);
    if (!item) return;
    const stock = Math.max(0, (item.stock || 0) + delta);
    if (typeof id === "string" && api.isConfigured()) {
      try { await api.updateProduct(id, { stock }); } catch (err) { return notify(err.message); }
    }
    const next = listings.map((l) => (l.id === id ? { ...l, stock } : l));
    setListings(next);
    localStorage.setItem("mf_listings", JSON.stringify(next));
  };

  const toggleListingStatus = async (item) => {
    const nextStatus = item.status === "paused" ? "active" : "paused";
    if (typeof item.id === "string" && api.isConfigured() && localStorage.getItem("mf_token")) {
      try { await api.updateProduct(item.id, { status: nextStatus }); } catch (err) { return notify(err.message); }
    }
    const next = listings.map((l) => (l.id === item.id ? { ...l, status: nextStatus } : l));
    setListings(next);
    localStorage.setItem("mf_listings", JSON.stringify(next));
    notify(nextStatus === "paused" ? "Listing paused" : "Listing resumed");
  };

  const deleteListing = async (id) => {
    if (typeof id === "string" && api.isConfigured()) {
      try { await api.deleteProduct(id); } catch (err) { return notify(err.message); }
    }
    const next = listings.filter((l) => l.id !== id);
    setListings(next);
    localStorage.setItem("mf_listings", JSON.stringify(next));
    notify("Listing removed");
  };

  const advanceOrder = (orderId) => {
    const next = orders.map((o) => {
      if (o.id !== orderId) return o;
      const idx = Math.min(ORDER_STEPS.length - 1, (o.statusIndex || 0) + 1);
      return { ...o, statusIndex: idx, status: ORDER_STEPS[idx] };
    });
    setOrders(next);
    localStorage.setItem("mf_orders", JSON.stringify(next));
    notify("Order status updated");
  };

  return (
    <PageWrap className="min-h-screen bg-[#FEFDF8] pb-24">
      <header className="bg-white/95 backdrop-blur-md border-b border-[#E8E2D6] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 pt-4 pb-2.5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-extrabold text-[#15803D] font-heading">Seller Dashboard</h1>
              <p className="text-[11px] text-[#6B7280] font-body">Manage products, stock & customer orders</p>
            </div>
            <button onClick={() => navigate("/market")} className="text-xs font-bold text-[#15803D] bg-[#E9F2EC] px-3 py-1.5 rounded-xl">
              View Store →
            </button>
          </div>

          {/* Analytics Summary */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-2.5 text-center">
              <p className="text-[9px] uppercase text-[#6B7280] font-heading">Revenue</p>
              <p className="text-sm font-extrabold text-[#15803D] font-heading">₹{totalRevenue.toLocaleString("en-IN")}</p>
            </div>
            <div className="bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-2.5 text-center">
              <p className="text-[9px] uppercase text-[#6B7280] font-heading">Products</p>
              <p className="text-sm font-extrabold text-[#1A1A1A] font-heading">{listings.length}</p>
            </div>
            <div className="bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-2.5 text-center">
              <p className="text-[9px] uppercase text-[#6B7280] font-heading">Orders</p>
              <p className="text-sm font-extrabold text-[#B7791F] font-heading">{orders.length}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-[#F7F4ED] p-1 rounded-xl">
            {[
              { id: "add", label: "+ Add Product" },
              { id: "inventory", label: `Inventory (${listings.length})` },
              { id: "orders", label: `Orders (${orders.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold font-heading transition-all ${
                  tab === t.id ? "bg-white text-[#15803D] shadow-sm" : "text-[#6B7280]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#15803D] text-white text-xs font-semibold font-heading px-4 py-2 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      <div className="max-w-md mx-auto px-4 pt-4 space-y-3">
        {/* ADD PRODUCT */}
        {tab === "add" && (
          <div className="bg-white border border-[#E8E2D6] rounded-2xl p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#374151] font-heading block mb-1.5">Product Photo</label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_PRODUCT_IMGS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setForm({ ...form, img: p.url })}
                    className={`rounded-xl overflow-hidden border-2 ${form.img === p.url ? "border-[#15803D]" : "border-transparent"}`}
                  >
                    <img src={p.url} alt={p.label} className="w-full h-14 object-cover" />
                  </button>
                ))}
              </div>
              <label className="mt-3 block rounded-xl border border-dashed border-[#B8C8BA] bg-[#F6FAF6] p-3">
                <span className="block text-xs font-bold text-[#374151]">Use a photo from your phone</span>
                <span className="block text-[11px] text-[#6B7280] mt-1">A real harvest or product photo helps buyers understand the item. JPG, PNG or WebP · up to 350 KB for local drafts.</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="mt-2 block w-full text-xs" />
              </label>
              {photoError && <p role="alert" className="text-[11px] text-red-600">{photoError}</p>}
              {form.img.startsWith("data:") && <div className="flex items-center gap-3 rounded-xl bg-[#F6FAF6] p-2"><img src={form.img} alt="Your uploaded product preview" className="w-16 h-16 rounded-lg object-cover" /><span className="text-xs text-[#374151]">Your photo is ready for this local draft.</span></div>}
              <label className="mt-2 block text-[11px] text-[#6B7280]">Or paste a public photo URL for a connected live listing
                <input type="url" placeholder="https://example.com/my-harvest-photo.jpg" value={form.img.startsWith("data:") ? "" : form.img} onChange={(e) => setForm((current) => ({ ...current, img: e.target.value }))} className="mt-1 w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2 text-xs outline-none" />
              </label>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Product Name</label>
              <input type="text" placeholder="e.g. Organic Turmeric Powder" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2.5 text-xs font-body outline-none focus:border-[#15803D]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Selling Price (₹)</label>
                <input type="number" placeholder="e.g. 120" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2.5 text-xs font-body outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Available Stock</label>
                <input type="number" placeholder="e.g. 200" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2.5 text-xs font-body outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Unit</label>
                <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-2.5 py-2.5 text-xs font-body outline-none">
                  {["kg", "quintal", "tonne", "litre", "bag", "piece"].map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Min Order</label>
                <input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                  className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-2.5 py-2.5 text-xs font-body outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-2.5 py-2.5 text-xs font-body outline-none">
                  {CATEGORIES.filter((c) => c.id !== "All").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Farm / Store Name</label>
                <input type="text" value={form.seller} onChange={(e) => setForm({ ...form, seller: e.target.value })}
                  className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2 text-xs font-body outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Location</label>
                <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2 text-xs font-body outline-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#374151] font-heading block mb-1">Description</label>
              <textarea rows={2} placeholder="Quality grade, harvest date, wholesale discounts..." value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2 text-xs font-body outline-none resize-none" />
            </div>

            <p className="text-[11px] text-[#72551B] bg-[#FFF9E9] border border-[#F0D9A4] rounded-lg p-2">
              In preview mode, this creates a draft on this device only. Other buyers cannot see it until the secure seller service is connected.
            </p>
            <button onClick={handlePublish} className="w-full bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
              {api.isConfigured() && localStorage.getItem("mf_token") && !form.img.startsWith("data:") ? "Submit listing" : "Save draft on this device"}
            </button>
          </div>
        )}

        {/* INVENTORY */}
        {tab === "inventory" && (
          <div className="space-y-2.5">
            {listings.map((item) => (
              <div key={item.id} className="bg-white border border-[#E8E2D6] rounded-2xl p-3 flex items-center gap-3">
                <img src={item.img} alt={item.title} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(item.category); }} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-[#1A1A1A] font-heading truncate">{item.title}</p>
                    {item.status === "paused" && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#FFF4E5] text-[#9A3412]">Paused</span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#6B7280] font-body">₹{item.price}/{item.unit} · Stock: <strong>{item.stock}</strong></p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <button onClick={() => updateStock(item.id, -10)} className="text-[10px] bg-[#F7F4ED] px-2 py-0.5 rounded font-bold">−10</button>
                    <button onClick={() => updateStock(item.id, 10)} className="text-[10px] bg-[#E9F2EC] text-[#15803D] px-2 py-0.5 rounded font-bold">+10</button>
                    <button onClick={() => toggleListingStatus(item)} className="text-[10px] bg-[#FFF8E6] text-[#72551B] px-2 py-0.5 rounded font-bold">
                      {item.status === "paused" ? "Resume" : "Pause"}
                    </button>
                    <button onClick={() => deleteListing(item.id)} className="text-[10px] text-red-600 ml-auto font-semibold">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SELLER ORDERS */}
        {tab === "orders" && (
          <div className="space-y-2.5">
            {orders.length === 0 ? (
              <div className="bg-white border border-[#E8E2D6] rounded-2xl p-8 text-center">
                <p className="text-sm font-bold text-[#1A1A1A] font-heading">No customer orders yet</p>
                <p className="text-xs text-[#6B7280] font-body mt-1">Orders placed in Mana Market will appear here for packing & dispatch.</p>
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="bg-white border border-[#E8E2D6] rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1A1A1A] font-heading">{o.id}</span>
                    <span className="text-[10px] font-bold bg-[#E9F2EC] text-[#15803D] px-2 py-0.5 rounded-md">{o.status}</span>
                  </div>
                  <p className="text-xs text-[#374151] font-body">
                    Buyer: <strong>{o.address?.name || "Customer"}</strong> · Total: <strong>₹{o.total}</strong> ({o.payment?.toUpperCase()})
                  </p>
                  {(o.statusIndex || 0) < ORDER_STEPS.length - 1 && !o.returnRequested && (
                    <button onClick={() => advanceOrder(o.id)} className="w-full bg-[#15803D] text-white text-xs font-bold font-heading py-2 rounded-xl">
                      Move to: {ORDER_STEPS[(o.statusIndex || 0) + 1]} →
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </PageWrap>
  );
}
