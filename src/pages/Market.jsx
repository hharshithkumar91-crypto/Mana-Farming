import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PageWrap, LiftCard, PressButton } from "../components/Motion.jsx";
import { CATEGORIES as ALL_CATS, DEFAULT_LISTINGS, mergeCatalogListings } from "../data/products.js";
import { api } from "../api.js";
import { getProductImageFallback } from "../utils/productImages.js";
import { useTheme } from "../themes/useTheme.js";

const CATEGORIES = ALL_CATS.map((c) => c.id);
const ORDER_STEPS = ["Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered"];

function Stars({ rating, count }) {
  if (typeof rating !== "number" || !Number.isFinite(rating) || !count) {
    return <span className="text-[10px] text-[#7A827D]">No reviews yet</span>;
  }
  return (
    <div className="flex items-center gap-1">
      <span className="text-[#B7791F]" aria-hidden="true">★</span>
      <span className="text-[11px] font-bold text-[#1A1A1A] font-heading">{rating.toFixed(1)}</span>
      <span className="text-[10px] text-[#6B7280] font-body">({count} reviews)</span>
    </div>
  );
}

export default function Market() {
  const { dark, toggleTheme } = useTheme();
  const locationState = useLocation().state;
  const navigate = useNavigate();
  const [tab, setTab] = useState("shop"); // shop | wishlist | orders
  const [listings, setListings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mf_listings"));
      return mergeCatalogListings(saved);
    } catch { return DEFAULT_LISTINGS; }
  });
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_cart")) || {}; } catch { return {}; }
  });
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_wishlist")) || []; } catch { return []; }
  });
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mf_orders")) || []; } catch { return []; }
  });

  useEffect(() => {
    if (!api.isConfigured()) return;
    let active = true;
    api.getProducts({ page: 1, limit: 120 }).then(({ products = [] }) => {
      if (!active || products.length === 0) return;
      const mapped = products.map((p) => ({
        id: p._id,
        sellerId: p.seller?._id,
        title: p.title,
        seller: p.seller?.name || "Farmer",
        location: p.location || p.seller?.district || "",
        verified: Boolean(p.seller?.verified),
        price: p.price,
        unit: p.unit,
        stock: p.stock,
        category: p.category,
        img: p.imageUrl || "/Mana-Farming/images/seeds.jpg",
        minOrder: p.minOrder || 1,
        description: p.description || "",
        rating: typeof p.rating === "number" ? p.rating : null,
        reviewsCount: Number(p.reviewsCount || 0),
        sampleListing: false,
        reviews: [],
        delivery: "Contact seller for delivery details",
      }));
      setListings(mapped);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [quickFilter, setQuickFilter] = useState("all"); // all | under200 | bulk | top
  const [sortBy, setSortBy] = useState("popular"); // popular | price_asc | price_desc | rating
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailQty, setDetailQty] = useState(1);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    setVisibleCount(24);
  }, [search, category, quickFilter, sortBy, tab]);

  useEffect(() => {
    if (locationState?.productId) {
      const found = listings.find((l) => l.id === locationState.productId);
      if (found) {
        setSelectedProduct(found);
        setDetailQty(found.minOrder || 1);
      }
    }
  }, [locationState, listings]);

  const [cartOpen, setCartOpen] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [payment, setPayment] = useState("upi");
  const [address, setAddress] = useState({ name: "", phone: "", line: "", district: "", pincode: "" });

  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null); // { orderId, item }
  const [reviewForm, setReviewForm] = useState({ stars: 5, text: "" });
  const [toast, setToast] = useState("");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const saveCart = (next) => { setCart(next); localStorage.setItem("mf_cart", JSON.stringify(next)); };
  const saveListings = (next) => { setListings(next); localStorage.setItem("mf_listings", JSON.stringify(next)); };
  const saveOrders = (next) => { setOrders(next); localStorage.setItem("mf_orders", JSON.stringify(next)); };

  const toggleWishlist = (id) => {
    const next = wishlist.includes(id) ? wishlist.filter((w) => w !== id) : [...wishlist, id];
    setWishlist(next);
    localStorage.setItem("mf_wishlist", JSON.stringify(next));
    notify(wishlist.includes(id) ? "Removed from Wishlist" : "Saved to Wishlist");
  };

  const addToCart = (id, qty = 1) => {
    const item = listings.find((l) => l.id === id);
    if (!item || item.stock <= 0) return notify("Out of stock");
    const current = cart[id] || 0;
    const nextQty = Math.min(item.stock, current + qty);
    saveCart({ ...cart, [id]: nextQty });
    notify(`Added ${qty} ${item.unit} to cart`);
  };

  const updateCartQty = (id, delta) => {
    const item = listings.find((l) => l.id === id);
    const nextQty = (cart[id] || 0) + delta;
    const next = { ...cart };
    if (nextQty <= 0) delete next[id];
    else next[id] = item ? Math.min(item.stock, nextQty) : nextQty;
    saveCart(next);
  };

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => ({ item: listings.find((l) => String(l.id) === id), qty }))
    .filter((e) => e.item && e.qty > 0);

  const totalItems = cartEntries.reduce((s, e) => s + e.qty, 0);
  const subtotal = cartEntries.reduce((s, e) => s + e.item.price * e.qty, 0);
  const discount = appliedCoupon === "FARM10" ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal > 500 || subtotal === 0 ? 0 : 40;
  const grandTotal = subtotal - discount + shipping;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "FARM10") {
      setAppliedCoupon("FARM10");
      notify("Coupon FARM10 applied (10% off)");
    } else {
      notify("Try coupon code FARM10 for 10% off");
    }
  };

  const handleCheckout = () => {
    if (!cartEntries.length) return;
    if (!address.name.trim() || !/^\d{6}$/.test(address.pincode.trim())) {
      return notify("Enter a name and valid 6-digit pincode for this preview.");
    }
    const orderItems = cartEntries.map(({ item, qty }) => ({
      id: item.id,
      title: item.title,
      seller: item.seller,
      unit: item.unit,
      qty,
      price: item.price,
      img: item.img,
    }));

    const newOrder = {
      id: "MF-" + String(Date.now()).slice(-6),
      items: orderItems,
      subtotal,
      discount,
      shipping,
      total: grandTotal,
      payment,
      address,
      date: new Date().toLocaleDateString("en-IN"),
      statusIndex: 0,
      status: "Preview only · not sent to seller",
      demoOrder: true,
      returnRequested: false,
    };

    // This is a local preview only. No backend confirms orders or payments.
    // Do not reserve stock or imply that the seller received this request.
    saveOrders([newOrder, ...orders]);
    saveCart({});
    setAppliedCoupon(null);
    setCartOpen(false);
    setTab("orders");
    notify("Demo order saved on this device only. No seller or payment provider was contacted.");
  };

  const advanceOrderStatus = (orderId) => {
    const next = orders.map((o) => {
      if (o.id !== orderId) return o;
      const nextIdx = Math.min(ORDER_STEPS.length - 1, (o.statusIndex || 0) + 1);
      return { ...o, statusIndex: nextIdx, status: ORDER_STEPS[nextIdx] };
    });
    saveOrders(next);
  };

  const requestReturn = (orderId) => {
    const next = orders.map((o) => (o.id === orderId ? { ...o, returnRequested: true, status: "Return Requested" } : o));
    saveOrders(next);
    notify("Return request submitted");
  };

  const submitReview = () => {
    if (!reviewTarget) return;
    const { item } = reviewTarget;
    if (item.sampleListing || orders.find((order) => order.id === reviewTarget.orderId)?.demoOrder) {
      notify("Reviews are available after a real, completed purchase.");
      setReviewTarget(null);
      return;
    }
    const updatedListings = listings.map((l) => {
      if (l.id !== item.id) return l;
      const prevCount = l.reviewsCount || 0;
      const prevRating = l.rating || 4.5;
      const newCount = prevCount + 1;
      const newRating = Number(((prevRating * prevCount + reviewForm.stars) / newCount).toFixed(1));
      const newRev = { id: Date.now(), author: address.name || "Verified Buyer", rating: reviewForm.stars, text: reviewForm.text || "Verified purchase" };
      return { ...l, rating: newRating, reviewsCount: newCount, reviews: [newRev, ...(l.reviews || [])] };
    });
    saveListings(updatedListings);
    setReviewTarget(null);
    setReviewForm({ stars: 5, text: "" });
    notify("Thank you! Your review has been published.");
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const filtered = listings
    .filter((l) => {
      const q = search.toLowerCase();
      const matchQ = !q || l.title.toLowerCase().includes(q) || l.seller.toLowerCase().includes(q) || (l.location || "").toLowerCase().includes(q) || l.category.toLowerCase().includes(q);
      const matchC = category === "All" || l.category === category;
      const matchW = tab === "wishlist" ? wishlist.includes(l.id) : true;
      const matchQF =
        quickFilter === "under200" ? l.price <= 200 :
        quickFilter === "bulk" ? Boolean(l.bulkNote || (l.minOrder && l.minOrder >= 2)) :
        quickFilter === "top" ? (l.rating || 0) >= 4.7 :
        true;
      return matchQ && matchC && matchW && matchQF;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      return (b.reviewsCount || 0) - (a.reviewsCount || 0);
    });

  return (
    <PageWrap className="min-h-screen bg-[#FAF8F2] dark:bg-[#141A16] pb-24">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1C241F]/95 backdrop-blur-md border-b border-[#E5E0D4] dark:border-[#2A362E]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-4 pb-2.5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate("/")} className="text-xs font-bold text-[#1E3D26] dark:text-[#86EFAC] bg-[#F2F5F0] dark:bg-[#232F27] px-2.5 py-1.5 rounded-xl">
                ← Home
              </button>
              <div>
                <h1 className="text-lg font-display text-[#1E3D26] dark:text-[#86EFAC] leading-tight">Mana Market</h1>
                <p className="text-[11px] text-[#5B6B61] dark:text-[#9CA3AF]">Farmer listings and sample catalogue</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {toggleTheme && (
                <button onClick={toggleTheme} className="w-9 h-9 rounded-xl border border-[#DDD7C8] dark:border-[#2A362E] flex items-center justify-center text-sm">
                  {dark ? "☀️" : "🌙"}
                </button>
              )}
              <button
                onClick={() => setCartOpen(true)}
                className="relative bg-[#1E3D26] text-white px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-bold active:scale-95 transition-transform"
              >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span>Cart</span>
              {totalItems > 0 && (
                <span className="bg-[#D4A843] text-[#1A1A1A] text-[10px] font-extrabold rounded-full px-1.5 py-0.5">
                  {totalItems}
                </span>
              )}
              </button>
            </div>
          </div>

          {/* Sub-navigation Tabs */}
          <div className="flex gap-1 bg-[#F7F4ED] p-1 rounded-xl">
            {[
              { id: "shop", label: "Shop" },
              { id: "wishlist", label: `Wishlist (${wishlist.length})` },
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

      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-4">
        {(tab === "shop" || tab === "wishlist") && (
          <div className="space-y-3">
            {!api.isConfigured() && (
              <div className="rounded-xl border border-[#F0D9A4] bg-[#FFF9E9] px-3 py-2.5 text-xs text-[#72551B]">
                <strong>Catalogue preview:</strong> Example products, prices and quantities are for browsing only. They are not confirmed seller offers. Ask for a current product photo, harvest date, grade and final price before buying.
              </div>
            )}
            {/* Search & Sort */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search seeds, rice, tomatoes, sellers..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white border border-[#E8E2D6] rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#1A1A1A] font-body outline-none focus:border-[#15803D]"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="bg-white border border-[#E8E2D6] rounded-xl px-2.5 py-2 text-xs font-semibold text-[#374151] font-body outline-none"
              >
                <option value="popular">Popular</option>
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low</option>
                <option value="price_desc">Price: High</option>
              </select>
            </div>

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold font-heading border transition-all ${
                    category === c ? "bg-[#15803D] text-white border-[#15803D]" : "bg-white text-[#374151] border-[#E8E2D6]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Quick Filter Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: `All (${listings.length})` },
                { id: "under200", label: "Under ₹200" },
                { id: "bulk", label: "Bulk & Wholesale" },
                { id: "top", label: "Top Rated 4.7+" },
              ].map((qf) => (
                <button
                  key={qf.id}
                  onClick={() => setQuickFilter(qf.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold font-heading border transition-colors ${
                    quickFilter === qf.id ? "bg-[#E9B94E] text-[#1A1A1A] border-[#E9B94E]" : "bg-white dark:bg-[#212422] text-[#374151] dark:text-[#D1D5DB] border-[#E8E2D6] dark:border-[#2F3531]"
                  }`}
                >
                  {qf.label}
                </button>
              ))}
              {compareIds.length > 0 && (
                <button
                  onClick={() => setCompareOpen(true)}
                  className="ml-auto bg-[#15803D] text-white px-3 py-1 rounded-full text-[11px] font-bold font-heading"
                >
                  Compare ({compareIds.length}/2) →
                </button>
              )}
            </div>

            {/* Product Grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-14 bg-white border border-[#E8E2D6] rounded-2xl">
                <p className="text-sm font-bold text-[#1A1A1A] font-heading">No products found</p>
                <p className="text-xs text-[#6B7280] font-body mt-1">Try a different search or category</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                  {filtered.slice(0, visibleCount).map((item) => {
                  const isWished = wishlist.includes(item.id);
                  return (
                    <LiftCard key={item.id} className="bg-white border border-[#E8E2D6] rounded-2xl overflow-hidden flex flex-col">
                      <div className="relative cursor-pointer" onClick={() => { setSelectedProduct(item); setDetailQty(item.minOrder || 1); }}>
                        <img src={item.img} alt={item.title} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(item.category); }} className="w-full h-36 sm:h-40 object-cover" loading="lazy" />
                        {item.sampleListing ? (
                          <span className="absolute top-2 left-2 bg-[#FFF9E9]/95 text-[#72551B] text-[9px] font-bold px-2 py-0.5 rounded-md">Demo Product – Not a Real Offer</span>
                        ) : item.verified ? (
                          <span className="absolute top-2 left-2 bg-[#15803D]/90 text-white text-[9px] font-bold font-heading px-2 py-0.5 rounded-md">✓ Seller verified</span>
                        ) : null}
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleWishlist(item.id); }}
                          aria-label="Wishlist"
                          className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center shadow-sm"
                        >
                          <svg className={`w-3.5 h-3.5 ${isWished ? "text-red-500" : "text-[#9CA3AF]"}`} fill={isWished ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
                      </div>

                      <div className="p-3 flex flex-col flex-1">
                        <h3
                          onClick={() => { setSelectedProduct(item); setDetailQty(item.minOrder || 1); }}
                          className="text-xs font-bold text-[#1A1A1A] font-heading leading-snug line-clamp-2 cursor-pointer"
                        >
                          {item.title}
                        </h3>
                        <p className="text-[10px] text-[#6B7280] font-body mt-0.5 truncate">
                          {item.sampleListing ? "Sample seller · Example location" : item.seller + " · " + (item.location || "Location not supplied")}
                        </p>
                        <div className="mt-1">
                          <Stars rating={item.rating} count={item.reviewsCount} />
                        </div>
                        <p className="text-[10px] text-[#16A34A] font-medium font-body mt-1">
                          {item.sampleListing ? "Example quantity: " + item.stock + " " + item.unit : item.stock > 0 ? item.stock + " " + item.unit + " listed" : "Out of stock"}
                        </p>

                        <div className="flex items-center justify-between gap-1 mt-auto pt-2">
                          <div>
                            <span className="text-sm font-extrabold text-[#1A1A1A] font-heading">₹{item.price}</span>
                            <span className="text-[10px] text-[#6B7280] font-body">/{item.unit}</span>
                            {!item.sampleListing && item.mrp > item.price && (
                              <span className="text-[10px] text-[#9CA3AF] line-through ml-1">₹{item.mrp}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => toggleCompare(item.id)}
                              title="Compare product"
                              className={`text-[10px] font-bold px-2 py-1.5 rounded-lg border ${
                                compareIds.includes(item.id)
                                  ? "bg-[#E9B94E] text-[#1A1A1A] border-[#E9B94E]"
                                  : "bg-[#F6FAF6] text-[#374151] border-[#DCE6DE]"
                              }`}
                            >
                              ⚖️
                            </button>
                            <PressButton
                              onClick={() => addToCart(item.id, item.minOrder || 1)}
                              disabled={item.stock <= 0}
                              className="bg-[#15803D] text-white text-[10px] font-bold font-heading px-2.5 py-1.5 rounded-lg disabled:opacity-40"
                            >
                              + Add
                            </PressButton>
                          </div>
                        </div>
                      </div>
                    </LiftCard>
                  );
                })}
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-white dark:bg-[#212422] border border-[#E8E2D6] dark:border-[#2F3531] rounded-2xl px-4 py-3 mt-3">
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-body">
                    Showing <strong className="text-[#1A1A1A] dark:text-white">{Math.min(visibleCount, filtered.length)}</strong> of{" "}
                    <strong className="text-[#1A1A1A] dark:text-white">{filtered.length}</strong> products
                  </p>
                  {visibleCount < filtered.length && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setVisibleCount((c) => Math.min(filtered.length, c + 24))}
                        className="bg-[#15803D] text-white text-xs font-bold font-heading px-4 py-2 rounded-xl hover:bg-[#166534] transition-colors"
                      >
                        Load More (+{Math.min(24, filtered.length - visibleCount)})
                      </button>
                      <button
                        onClick={() => setVisibleCount(filtered.length)}
                        className="bg-[#F6FAF6] dark:bg-[#181818] text-[#15803D] dark:text-[#86EFAC] border border-[#DCE6DE] dark:border-[#2F3531] text-xs font-bold font-heading px-3 py-2 rounded-xl"
                      >
                        Show All ({filtered.length})
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === "orders" && (
          <div className="space-y-3 pt-1">
            {orders.length === 0 ? (
              <div className="text-center py-14 bg-white border border-[#E8E2D6] rounded-2xl">
                <p className="text-sm font-bold text-[#1A1A1A] font-heading">No orders yet</p>
                <p className="text-xs text-[#6B7280] font-body mt-1">Products you order will appear here with live tracking</p>
                <button onClick={() => setTab("shop")} className="mt-4 bg-[#15803D] text-white text-xs font-bold font-heading px-5 py-2.5 rounded-xl">
                  Browse Market
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-white border border-[#E8E2D6] rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-[#1A1A1A] font-heading">{order.id}</span>
                      <span className="text-[10px] text-[#6B7280] font-body ml-2">{order.date}</span>
                    </div>
                    <span className="bg-[#E9F2EC] text-[#15803D] text-[10px] font-bold font-heading px-2.5 py-1 rounded-lg">
                      {order.status}
                    </span>
                  </div>

                  {/* Only server-confirmed orders should show fulfilment progress. */}
                  {order.demoOrder ? (
                    <p className="rounded-lg bg-[#FFF9E9] border border-[#F0D9A4] px-3 py-2 text-[11px] text-[#72551B]">Saved on this device as a preview. The seller has not received this order.</p>
                  ) : !order.returnRequested && (
                    <div className="pt-1">
                      <div className="flex items-center justify-between text-[9px] font-semibold font-body text-[#6B7280] mb-1">
                        {ORDER_STEPS.map((st, idx) => (
                          <span key={st} className={idx <= (order.statusIndex || 0) ? "text-[#15803D] font-bold" : ""}>
                            {st.split(" ")[0]}
                          </span>
                        ))}
                      </div>
                      <div className="h-1.5 bg-[#F7F4ED] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#15803D] rounded-full transition-all duration-300"
                          style={{ width: `${(((order.statusIndex || 0) + 1) / ORDER_STEPS.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-2 border-t border-[#F7F4ED] pt-2">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs font-body">
                        <div className="flex items-center gap-2 min-w-0">
                          {it.img && <img src={it.img} alt={it.title} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback("Vegetables"); }} className="w-9 h-9 rounded-lg object-cover" />}
                          <div className="truncate">
                            <p className="font-semibold text-[#1A1A1A] truncate">{it.title}</p>
                            <p className="text-[10px] text-[#6B7280]">{it.qty} {it.unit} × ₹{it.price}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="font-bold text-[#1A1A1A]">₹{it.price * it.qty}</span>
                          {order.status === "Delivered" && (
                            <button
                              onClick={() => setReviewTarget({ orderId: order.id, item: it })}
                              className="text-[10px] font-bold text-[#B7791F] bg-[#FEF3C7] px-2 py-1 rounded-lg"
                            >
                              Rate ★
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#F7F4ED]">
                    <span className="text-xs font-extrabold text-[#15803D] font-heading">
                      Total: ₹{order.total} ({order.payment?.toUpperCase()})
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setInvoiceOrder(order)}
                        className="text-[10px] font-semibold text-[#374151] bg-[#F7F4ED] px-2.5 py-1.5 rounded-lg"
                      >
                        Invoice
                      </button>
                      {!order.demoOrder && (order.statusIndex || 0) < ORDER_STEPS.length - 1 && !order.returnRequested && (
                        <button
                          onClick={() => advanceOrderStatus(order.id)}
                          className="text-[10px] font-bold text-white bg-[#16A34A] px-2.5 py-1.5 rounded-lg"
                        >
                          Update Status
                        </button>
                      )}
                      {!order.demoOrder && order.status === "Delivered" && !order.returnRequested && (
                        <button
                          onClick={() => requestReturn(order.id)}
                          className="text-[10px] font-semibold text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg"
                        >
                          Return
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Product Detail Modal (Amazon-style with Interactive Quantity & Price) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedProduct(null)} />
          <div className="relative bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[88vh] overflow-y-auto">
            <div className="relative">
              <img src={selectedProduct.img} alt={selectedProduct.title} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(selectedProduct.category); }} className="w-full h-56 object-cover" />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-[#1A1A1A] font-bold shadow"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#16A34A] bg-[#E9F2EC] px-2 py-0.5 rounded-md">
                    {selectedProduct.category}
                  </span>
                  <Stars rating={selectedProduct.rating} count={selectedProduct.reviewsCount} />
                </div>
                <h2 className="text-lg font-extrabold text-[#1A1A1A] font-heading mt-2">{selectedProduct.title}</h2>
                <p className="text-xs text-[#6B7280] font-body mt-0.5">
                  {selectedProduct.sampleListing ? "Demo Product – Not a Real Offer · " + (selectedProduct.location || "India") : <>Sold by <strong className="text-[#1A1A1A]">{selectedProduct.seller}</strong> ({selectedProduct.location || "Location not supplied"})</>}
                  {!selectedProduct.sampleListing && selectedProduct.verified && " · ✓ Verified Seller"}
                </p>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#15803D] font-heading">₹{selectedProduct.price}</span>
                <span className="text-xs text-[#6B7280] font-body">/ {selectedProduct.unit}</span>
                {!selectedProduct.sampleListing && selectedProduct.mrp > selectedProduct.price && (
                  <span className="text-xs text-[#9CA3AF] line-through">₹{selectedProduct.mrp}</span>
                )}
              </div>

              <p className="text-xs text-[#374151] font-body leading-relaxed">{selectedProduct.description}</p>

              {/* Specifications Grid */}
              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#F6FAF6] border border-[#DCE6DE] rounded-xl p-3">
                <div><span className="text-[#6B7280]">Brand:</span> <strong>{selectedProduct.brand || selectedProduct.seller}</strong></div>
                <div><span className="text-[#6B7280]">Origin:</span> <strong>{selectedProduct.origin || selectedProduct.location}</strong></div>
                {selectedProduct.packaging && <div><span className="text-[#6B7280]">Pack:</span> <strong>{selectedProduct.packaging}</strong></div>}
                {selectedProduct.grade && <div><span className="text-[#6B7280]">Grade:</span> <strong>{selectedProduct.grade}</strong></div>}
                {selectedProduct.bulkNote && <div className="col-span-2 text-[#15803D] font-bold">Wholesale: {selectedProduct.bulkNote}</div>}
              </div>

              <div className="bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-3 flex items-center justify-between text-xs font-body">
                <span>🚚 {selectedProduct.delivery || "Delivery in 2 days"}</span>
                <span className="font-bold text-[#16A34A]">{selectedProduct.stock} {selectedProduct.unit} left</span>
              </div>

              {/* Interactive Quantity & Price Calculator */}
              <div className="bg-[#F7F4ED] rounded-2xl p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#6B7280] font-heading">Select Quantity</p>
                  <p className="text-sm font-extrabold text-[#1A1A1A] font-heading mt-0.5">
                    {detailQty} {selectedProduct.unit} = ₹{(detailQty * selectedProduct.price).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setDetailQty((q) => Math.max(selectedProduct.minOrder || 1, q - 1))}
                    className="w-8 h-8 bg-white border border-[#E8E2D6] rounded-xl font-bold text-[#15803D]"
                  >
                    −
                  </button>
                  <span className="text-sm font-extrabold text-[#1A1A1A] w-8 text-center">{detailQty}</span>
                  <button
                    onClick={() => setDetailQty((q) => Math.min(selectedProduct.stock, q + 1))}
                    className="w-8 h-8 bg-[#15803D] text-white rounded-xl font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={async () => {
                    if (selectedProduct.sellerId && api.isConfigured() && localStorage.getItem("mf_token")) {
                      try {
                        await api.startConversation(selectedProduct.sellerId, selectedProduct.id);
                        setSelectedProduct(null);
                        navigate("/messages");
                        return;
                      } catch (err) {
                        notify(err.message || "Unable to start conversation");
                      }
                    }
                    setSelectedProduct(null);
                    navigate("/messages", { state: { farmerName: selectedProduct.seller, productTitle: selectedProduct.title } });
                  }}
                  className="w-full border border-[#15803D] text-[#15803D] font-bold font-heading py-2.5 rounded-xl text-xs"
                >
                  Contact Farmer / Enquiry
                </button>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => { addToCart(selectedProduct.id, detailQty); setSelectedProduct(null); }}
                    className="flex-1 bg-[#E9F2EC] text-[#15803D] font-bold font-heading py-3 rounded-xl text-xs"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={() => { addToCart(selectedProduct.id, detailQty); setSelectedProduct(null); setCartOpen(true); }}
                    className="flex-1 bg-[#15803D] text-white font-bold font-heading py-3 rounded-xl text-xs"
                  >
                    Buy Now · ₹{(detailQty * selectedProduct.price).toLocaleString("en-IN")}
                  </button>
                </div>
              </div>

              {/* Reviews */}
              <div className="border-t border-[#E8E2D6] pt-3">
                <h3 className="text-xs font-bold text-[#1A1A1A] font-heading mb-2">Customer Reviews</h3>
                {(selectedProduct.reviews || []).length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] font-body">No written reviews yet.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedProduct.reviews.map((r) => (
                      <div key={r.id} className="bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#1A1A1A] font-heading">{r.author}</span>
                          <span className="text-[10px] font-bold text-[#B7791F]">{"★".repeat(r.rating)}</span>
                        </div>
                        <p className="text-xs text-[#374151] font-body mt-1">{r.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Sheet */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <div className="relative bg-white rounded-t-3xl p-5 max-h-[88vh] overflow-y-auto max-w-md mx-auto w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-[#1A1A1A] text-base font-heading">Checkout ({totalItems} items)</h2>
              <button onClick={() => setCartOpen(false)} className="text-[#9CA3AF] text-xl">✕</button>
            </div>

            {cartEntries.length === 0 ? (
              <p className="text-xs text-[#6B7280] font-body py-8 text-center">Your cart is empty.</p>
            ) : (
              <>
                <div className="space-y-2">
                  {cartEntries.map(({ item, qty }) => (
                    <div key={item.id} className="flex items-center justify-between bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={item.img} alt={item.title} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(item.category); }} className="w-10 h-10 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1A1A1A] truncate">{item.title}</p>
                          <p className="text-[10px] text-[#6B7280]">₹{item.price}/{item.unit} · Subtotal ₹{item.price * qty}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 bg-[#F7F4ED] rounded-lg text-[#15803D] font-bold">−</button>
                        <span className="text-xs font-bold w-6 text-center">{qty}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 bg-[#15803D] text-white rounded-lg font-bold">+</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon code (try FARM10)"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="flex-1 bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl px-3 py-2 text-xs font-body outline-none"
                  />
                  <button onClick={applyCoupon} className="bg-[#16A34A] text-white text-xs font-bold font-heading px-3.5 rounded-xl">
                    Apply
                  </button>
                </div>

                {/* Delivery Address */}
                <div className="bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-3 space-y-2">
                  <p className="text-xs font-bold text-[#1A1A1A] font-heading">Delivery Address</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="Full Name" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })}
                      className="bg-white border border-[#E8E2D6] rounded-lg px-2.5 py-1.5 text-xs outline-none" />
                    <input type="tel" placeholder="Phone" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      className="bg-white border border-[#E8E2D6] rounded-lg px-2.5 py-1.5 text-xs outline-none" />
                    <input type="text" placeholder="Village / Street" value={address.line} onChange={(e) => setAddress({ ...address, line: e.target.value })}
                      className="bg-white border border-[#E8E2D6] rounded-lg px-2.5 py-1.5 text-xs outline-none" />
                    <input type="text" placeholder="Pincode" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      className="bg-white border border-[#E8E2D6] rounded-lg px-2.5 py-1.5 text-xs outline-none" />
                  </div>
                </div>

                {/* Payment */}
                <div>
                  <p className="text-xs font-bold text-[#1A1A1A] font-heading mb-1.5">Payment preference (preview only — no payment will be made)</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "upi", label: "UPI / GPay" },
                      { id: "card", label: "Card / Net" },
                      { id: "cod", label: "Cash (COD)" },
                    ].map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setPayment(p.id)}
                        className={`py-2 rounded-xl text-[11px] font-bold font-heading border ${
                          payment === p.id ? "bg-[#15803D] text-white border-[#15803D]" : "bg-[#FEFDF8] text-[#374151] border-[#E8E2D6]"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bill Breakdown */}
                <div className="border-t border-[#E8E2D6] pt-3 space-y-1 text-xs font-body">
                  <div className="flex justify-between text-[#6B7280]"><span>Subtotal</span><span>₹{subtotal}</span></div>
                  {discount > 0 && <div className="flex justify-between text-[#16A34A] font-semibold"><span>Discount (FARM10)</span><span>−₹{discount}</span></div>}
                  <div className="flex justify-between text-[#6B7280]"><span>Delivery</span><span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span></div>
                  <div className="flex justify-between text-sm font-extrabold text-[#1A1A1A] font-heading pt-1"><span>Grand Total</span><span>₹{grandTotal}</span></div>
                </div>

                <p className="text-[11px] text-[#72551B] bg-[#FFF9E9] border border-[#F0D9A4] rounded-lg p-2">Preview only. This saves an example order on this device. It does not contact a farmer, reserve stock, arrange delivery or collect payment.</p>
                <button onClick={handleCheckout} className="w-full bg-[#B7791F] text-white font-bold font-heading py-3.5 rounded-xl text-sm active:scale-[0.98] transition-transform">
                  Save demo order · ₹{grandTotal}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setInvoiceOrder(null)} />
          <div className="relative bg-white rounded-2xl p-5 max-w-sm w-full space-y-3">
            <div className="flex items-center justify-between border-b border-[#E8E2D6] pb-2">
              <h3 className="font-extrabold text-[#15803D] font-heading">Tax Invoice · {invoiceOrder.id}</h3>
              <button onClick={() => setInvoiceOrder(null)} className="text-[#9CA3AF]">✕</button>
            </div>
            <p className="text-xs text-[#6B7280] font-body">Date: {invoiceOrder.date} · {invoiceOrder.demoOrder ? "Demo preview only — no payment made" : "Payment: " + invoiceOrder.payment?.toUpperCase()}</p>
            {invoiceOrder.address && (
              <p className="text-xs text-[#374151] font-body">
                Ship to: <strong>{invoiceOrder.address.name}</strong>, {invoiceOrder.address.line}, {invoiceOrder.address.district} - {invoiceOrder.address.pincode}
              </p>
            )}
            <div className="border-y border-[#E8E2D6] py-2 space-y-1 text-xs">
              {invoiceOrder.items.map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span>{it.title} ({it.qty} {it.unit})</span>
                  <span className="font-bold">₹{it.price * it.qty}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#1A1A1A]">
              <span>Total Paid</span>
              <span>₹{invoiceOrder.total}</span>
            </div>
            <button onClick={() => window.print()} className="w-full bg-[#15803D] text-white text-xs font-bold font-heading py-2.5 rounded-xl">
              Print / Save Invoice
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Product Comparison Modal */}
      {compareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setCompareOpen(false)} />
          <div className="relative bg-white dark:bg-[#212422] rounded-2xl p-5 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E2D6] pb-3">
              <h3 className="font-extrabold text-base font-heading">Product Comparison</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => { setCompareIds([]); setCompareOpen(false); }} className="text-xs text-red-600 font-semibold">Clear</button>
                <button onClick={() => setCompareOpen(false)} className="text-[#9CA3AF] text-lg">✕</button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {compareIds.map((cid) => {
                const p = listings.find((l) => l.id === cid);
                if (!p) return null;
                return (
                  <div key={p.id} className="bg-[#F6FAF6] dark:bg-[#181818] border border-[#DCE6DE] dark:border-[#2F3531] rounded-xl p-3.5 space-y-2 text-xs">
                    <img src={p.img} alt={p.title} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getProductImageFallback(p.category); }} className="w-full h-32 object-cover rounded-lg" />
                    <h4 className="font-extrabold text-sm font-heading">{p.title}</h4>
                    <p><strong>Price:</strong> ₹{p.price}/{p.unit} {p.mrp > p.price ? `(MRP ₹${p.mrp})` : ""}</p>
                    <p><strong>Seller:</strong> {p.seller} ({p.location})</p>
                    <p><strong>Origin:</strong> {p.origin || p.location}</p>
                    <p><strong>Grade / Pack:</strong> {p.grade || p.category} · {p.packaging || p.unit}</p>
                    <p><strong>Bulk Deal:</strong> {p.bulkNote || `Min order ${p.minOrder || 1} ${p.unit}`}</p>
                    <p><strong>Reviews & Stock:</strong> {typeof p.rating === "number" && p.reviewsCount > 0 ? "★ " + p.rating.toFixed(1) + " (" + p.reviewsCount + " reviews)" : "No reviews yet"} · {p.sampleListing ? "example quantity: " : ""}{p.stock} {p.unit}</p>
                    <button onClick={() => { addToCart(p.id, p.minOrder || 1); setCompareOpen(false); }} className="w-full bg-[#15803D] text-white font-bold py-2 rounded-lg">
                      + Add to Cart
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Rate & Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setReviewTarget(null)} />
          <div className="relative bg-white rounded-2xl p-5 max-w-sm w-full space-y-3">
            <h3 className="font-bold text-[#1A1A1A] font-heading">Rate {reviewTarget.item.title}</h3>
            <div className="flex gap-2 justify-center py-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setReviewForm((r) => ({ ...r, stars: s }))}
                  className={`text-2xl ${s <= reviewForm.stars ? "text-[#B7791F]" : "text-[#E8E2D6]"}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              placeholder="Write your feedback on product quality & delivery..."
              value={reviewForm.text}
              onChange={(e) => setReviewForm((r) => ({ ...r, text: e.target.value }))}
              className="w-full bg-[#FEFDF8] border border-[#E8E2D6] rounded-xl p-3 text-xs font-body outline-none resize-none"
            />
            <div className="flex gap-2">
              <button onClick={() => setReviewTarget(null)} className="flex-1 bg-[#F7F4ED] text-[#374151] text-xs font-bold py-2.5 rounded-xl">Cancel</button>
              <button onClick={submitReview} className="flex-1 bg-[#15803D] text-white text-xs font-bold py-2.5 rounded-xl">Submit Review</button>
            </div>
          </div>
        </div>
      )}
    </PageWrap>
  );
}
