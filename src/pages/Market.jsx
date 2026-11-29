import React, { useState } from "react";

const INITIAL_LISTINGS = [
  { id: 1, title: "Fresh Tomatoes", seller: "Raju Farms, Guntur", price: 25, unit: "kg", category: "Produce", emoji: "🍅", stock: 500 },
  { id: 2, title: "Basmati Rice", seller: "Kumar Exports, Kurnool", price: 65, unit: "kg", category: "Grains", emoji: "🌾", stock: 2000 },
  { id: 3, title: "Groundnut Oil", seller: "Lakshmi Traders, Nellore", price: 160, unit: "litre", category: "Oil", emoji: "🫙", stock: 100 },
  { id: 4, title: "Cotton Seed", seller: "Green Agro, Warangal", price: 450, unit: "pack", category: "Seeds", emoji: "🌱", stock: 300 },
  { id: 5, title: "Guntur Red Chilli", seller: "Spice Hub, Guntur", price: 220, unit: "kg", category: "Spices", emoji: "🌶️", stock: 150 },
  { id: 6, title: "Turmeric Powder", seller: "Organic Fields, Nizamabad", price: 180, unit: "kg", category: "Spices", emoji: "🟡", stock: 200 },
  { id: 7, title: "Groundnut (Raw)", seller: "Farmers Coop, Anantapur", price: 70, unit: "kg", category: "Grains", emoji: "🥜", stock: 800 },
  { id: 8, title: "Neem Pesticide", seller: "Eco Agro, Hyderabad", price: 320, unit: "litre", category: "Inputs", emoji: "🧪", stock: 60 },
];

const CATEGORIES = ["All", "Produce", "Grains", "Seeds", "Spices", "Oil", "Inputs"];

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="ml-1 bg-[#DC2626] text-white text-[9px] font-bold rounded-full px-1.5 py-0.5 font-['Manrope']">{count}</span>
  );
}

export default function Market() {
  const [mode, setMode] = useState("buy");
  const [listings, setListings] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_listings")) || INITIAL_LISTINGS; } catch { return INITIAL_LISTINGS; }
  });
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_orders")) || []; } catch { return []; }
  });
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [payment, setPayment] = useState("upi");
  const [newItem, setNewItem] = useState({ title: "", price: "", unit: "kg", category: "Produce", stock: "100", seller: "My Farm", emoji: "🌱" });
  const [sellSuccess, setSellSuccess] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(null);

  const saveListings = (next) => { setListings(next); localStorage.setItem("mf_listings", JSON.stringify(next)); };
  const saveOrders = (next) => { setOrders(next); localStorage.setItem("mf_orders", JSON.stringify(next)); };

  const addToCart = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const removeFromCart = (id) => setCart((c) => { const n = { ...c }; if (n[id] > 1) n[id]--; else delete n[id]; return n; });

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = listings.find((l) => l.id === parseInt(id));
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const handleCheckout = () => {
    if (!totalItems) return;
    const items = Object.entries(cart).map(([id, qty]) => {
      const item = listings.find((l) => l.id === parseInt(id));
      return { title: item?.title || "Item", qty, price: item?.price || 0, emoji: item?.emoji || "📦" };
    });
    const order = {
      id: "ORD-" + String(Date.now()).slice(-5),
      items,
      total: totalPrice,
      payment,
      date: new Date().toLocaleDateString("en-IN"),
      status: "Confirmed",
    };
    saveOrders([order, ...orders]);
    setCheckoutSuccess(order);
    setCart({});
    setCartOpen(false);
  };

  const handleSell = () => {
    if (!newItem.title.trim() || !newItem.price) return;
    const item = {
      id: Date.now(),
      ...newItem,
      price: parseFloat(newItem.price),
      stock: parseInt(newItem.stock) || 100,
    };
    saveListings([item, ...listings]);
    setNewItem({ title: "", price: "", unit: "kg", category: "Produce", stock: "100", seller: "My Farm", emoji: "🌱" });
    setSellSuccess(true);
    setTimeout(() => setSellSuccess(false), 3000);
  };

  const filtered = listings.filter((l) => {
    const q = search.toLowerCase();
    const matchQ = !q || l.title.toLowerCase().includes(q) || l.seller.toLowerCase().includes(q);
    const matchC = category === "All" || l.category === category;
    return matchQ && matchC;
  });

  const TABS = [
    { id: "buy", label: "Buy" },
    { id: "sell", label: "Sell" },
    { id: "orders", label: "Orders" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-[#E6DFD1] sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 pt-4 pb-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-bold text-[#1C241B] font-['Manrope']">Agri Market</h1>
              <p className="text-xs text-[#5C665A] font-['Manrope']">Buy & sell farm produce directly</p>
            </div>
            {totalItems > 0 && (
              <button onClick={() => setCartOpen(true)}
                className="relative bg-[#166534] text-white px-3 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold font-['Manrope'] active:scale-95 transition-transform">
                🛒
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#D97706] rounded-full text-[10px] font-bold flex items-center justify-center">{totalItems}</span>
              </button>
            )}
          </div>
          {/* Tabs */}
          <div className="flex gap-1 bg-[#F3EDE0] p-1 rounded-xl">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => { setMode(t.id); setCheckoutSuccess(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold font-['Manrope'] transition-all ${mode === t.id ? "bg-white text-[#166534] shadow-sm" : "text-[#5C665A]"}`}>
                {t.label}
                {t.id === "orders" && orders.length > 0 && <Badge count={orders.length} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4">
        {/* BUY TAB */}
        {mode === "buy" && (
          <div className="space-y-3">
            {/* Search */}
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input type="text" placeholder="Search produce, seeds, spices..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-[#E6DFD1] rounded-xl pl-9 pr-4 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#166534]/30" />
            </div>
            {/* Category strip */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setCategory(c)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold font-['Manrope'] border transition-all ${category === c ? "bg-[#166534] text-white border-[#166534]" : "bg-white text-[#5C665A] border-[#E6DFD1]"}`}>
                  {c}
                </button>
              ))}
            </div>

            {/* Product grid */}
            <div className="grid grid-cols-2 gap-3">
              {filtered.map((item) => (
                <div key={item.id} className="bg-white border border-[#E6DFD1] rounded-2xl p-3 flex flex-col">
                  <div className="w-full h-20 bg-[#F3EDE0] rounded-xl flex items-center justify-center text-4xl mb-2">{item.emoji}</div>
                  <div className="font-bold text-[#1C241B] text-xs font-['Manrope'] leading-tight">{item.title}</div>
                  <div className="text-[10px] text-[#9CA3AF] font-['Manrope'] mt-0.5 truncate">{item.seller}</div>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div>
                      <span className="font-bold text-[#1C241B] text-sm font-['Manrope']">₹{item.price}</span>
                      <span className="text-[10px] text-[#9CA3AF] font-['Manrope']">/{item.unit}</span>
                    </div>
                    {cart[item.id] ? (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => removeFromCart(item.id)} className="w-6 h-6 bg-[#F3EDE0] rounded-lg flex items-center justify-center text-[#166534] font-bold text-sm">−</button>
                        <span className="text-xs font-bold text-[#1C241B] font-['Manrope'] w-4 text-center">{cart[item.id]}</span>
                        <button onClick={() => addToCart(item.id)} className="w-6 h-6 bg-[#166534] rounded-lg flex items-center justify-center text-white font-bold text-sm">+</button>
                      </div>
                    ) : (
                      <button onClick={() => addToCart(item.id)} className="bg-[#166534] text-white text-[10px] font-bold font-['Manrope'] px-2.5 py-1.5 rounded-lg active:scale-95 transition-transform">
                        Add
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <div className="text-4xl mb-2">📦</div>
                <p className="text-sm text-[#5C665A] font-['Manrope']">No products found</p>
              </div>
            )}
          </div>
        )}

        {/* SELL TAB */}
        {mode === "sell" && (
          <div className="space-y-3">
            {sellSuccess && (
              <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-3 flex items-center gap-2">
                <span className="text-[#166534] text-lg">✅</span>
                <p className="text-sm font-semibold text-[#166534] font-['Manrope']">Listing published successfully!</p>
              </div>
            )}
            <div className="bg-white border border-[#E6DFD1] rounded-2xl p-4 space-y-3">
              <h2 className="font-bold text-[#1C241B] text-sm font-['Manrope']">List your produce</h2>
              {[
                { label: "Product Name", key: "title", placeholder: "e.g. Fresh Tomatoes", type: "text" },
                { label: "Seller / Farm Name", key: "seller", placeholder: "e.g. Raju Farms, Guntur", type: "text" },
                { label: "Price (₹)", key: "price", placeholder: "e.g. 25", type: "number" },
                { label: "Stock (qty)", key: "stock", placeholder: "e.g. 100", type: "number" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder} value={newItem[f.key]}
                    onChange={(e) => setNewItem((n) => ({ ...n, [f.key]: e.target.value }))}
                    className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none focus:ring-2 focus:ring-[#166534]/30" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Unit</label>
                  <select value={newItem.unit} onChange={(e) => setNewItem((n) => ({ ...n, unit: e.target.value }))}
                    className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none">
                    {["kg", "litre", "quintal", "tonne", "pack", "bundle"].map((u) => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-1">Category</label>
                  <select value={newItem.category} onChange={(e) => setNewItem((n) => ({ ...n, category: e.target.value }))}
                    className="w-full bg-[#F9F5EE] border border-[#E6DFD1] rounded-xl px-3 py-2.5 text-sm text-[#1C241B] font-['Manrope'] outline-none">
                    {["Produce", "Grains", "Seeds", "Spices", "Oil", "Inputs"].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={handleSell}
                className="w-full bg-[#166534] text-white font-bold font-['Manrope'] py-3 rounded-xl text-sm active:scale-[0.98] transition-transform">
                Publish Listing
              </button>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {mode === "orders" && (
          <div className="space-y-3">
            {checkoutSuccess && (
              <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-4">
                <p className="text-sm font-bold text-[#166534] font-['Manrope']">✅ Order placed! #{checkoutSuccess.id}</p>
                <p className="text-xs text-[#5C665A] font-['Manrope'] mt-1">Total: ₹{checkoutSuccess.total} · {checkoutSuccess.payment.toUpperCase()}</p>
              </div>
            )}
            {orders.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-sm text-[#5C665A] font-['Manrope']">No orders yet</p>
                <p className="text-xs text-[#9CA3AF] font-['Manrope'] mt-1">Your purchases will appear here</p>
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="bg-white border border-[#E6DFD1] rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#1C241B] font-['Manrope']">{o.id}</span>
                    <span className="bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-[10px] font-bold font-['Manrope'] px-2 py-0.5 rounded-lg">{o.status}</span>
                  </div>
                  <div className="space-y-1 mb-2">
                    {o.items.map((item, j) => (
                      <div key={j} className="flex items-center justify-between text-xs text-[#5C665A] font-['Manrope']">
                        <span>{item.emoji || "📦"} {item.title} × {item.qty}</span>
                        <span className="font-semibold">₹{item.price * item.qty}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#F3EDE0]">
                    <span className="text-[10px] text-[#9CA3AF] font-['Manrope']">{o.date} · {o.payment?.toUpperCase()}</span>
                    <span className="text-sm font-bold text-[#1C241B] font-['Manrope']">₹{o.total}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Cart sheet */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <div className="relative bg-white rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto max-w-md mx-auto w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-[#1C241B] text-base font-['Manrope']">Your Cart</h2>
              <button onClick={() => setCartOpen(false)} className="text-[#9CA3AF] text-xl">✕</button>
            </div>
            <div className="space-y-2 mb-4">
              {Object.entries(cart).map(([id, qty]) => {
                const item = listings.find((l) => l.id === parseInt(id));
                if (!item) return null;
                return (
                  <div key={id} className="flex items-center justify-between bg-[#F9F5EE] rounded-xl px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{item.emoji}</span>
                      <div>
                        <div className="text-xs font-bold text-[#1C241B] font-['Manrope']">{item.title}</div>
                        <div className="text-[10px] text-[#9CA3AF] font-['Manrope']">₹{item.price}/{item.unit}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => removeFromCart(parseInt(id))} className="w-6 h-6 bg-white border border-[#E6DFD1] rounded-lg text-[#166534] font-bold text-sm">−</button>
                      <span className="text-xs font-bold text-[#1C241B] font-['Manrope'] w-4 text-center">{qty}</span>
                      <button onClick={() => addToCart(parseInt(id))} className="w-6 h-6 bg-[#166534] rounded-lg text-white font-bold text-sm">+</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-[#E6DFD1] pt-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#1C241B] font-['Manrope']">Total</span>
                <span className="text-lg font-bold text-[#166534] font-['Manrope']">₹{totalPrice}</span>
              </div>
            </div>
            <div className="mb-4">
              <label className="text-xs font-semibold text-[#5C665A] font-['Manrope'] block mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[{ id: "upi", label: "UPI / GPay" }, { id: "cod", label: "Cash on Delivery" }].map((p) => (
                  <button key={p.id} onClick={() => setPayment(p.id)}
                    className={`py-2.5 rounded-xl text-xs font-bold font-['Manrope'] border transition-all ${payment === p.id ? "bg-[#166534] text-white border-[#166534]" : "bg-[#F9F5EE] text-[#5C665A] border-[#E6DFD1]"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleCheckout} className="w-full bg-[#D97706] text-white font-bold font-['Manrope'] py-3.5 rounded-xl text-sm active:scale-[0.98] transition-transform">
              Place Order · ₹{totalPrice}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
