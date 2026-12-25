import React from "react";
import { LiftCard } from "../../components/Motion.jsx";
import { getProductImageFallback } from "../../utils/productImages.js";

export default function ProductCard({ item, qty, wished, onToggleWish, onAdd, onDelta, onOpen, compact = false }) {
  const discount = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;

  return (
    <LiftCard className="mf-card overflow-hidden flex flex-col">
      <div className="relative cursor-pointer" onClick={() => onOpen(item)}>
        <img
          src={item.img}
          alt={item.title}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = getProductImageFallback(item.category);
          }}
          className={`w-full ${compact ? "h-28" : "h-32 md:h-36"} object-cover bg-[var(--mf-surface-alt)]`}
          loading="lazy"
        />

        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1">
          {discount > 0 ? (
            <span className="bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] text-[9px] font-extrabold font-heading px-2 py-0.5 rounded-full">
              {discount}% OFF
            </span>
          ) : (
            <span className="bg-[var(--mf-accent)]/90 text-[var(--mf-accent-contrast)] text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full">
              {item.category}
            </span>
          )}
          <button
            type="button"
            aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWish(item.id);
            }}
            className="w-7 h-7 rounded-full bg-[var(--mf-surface)]/95 border border-[var(--mf-border)] flex items-center justify-center text-xs shadow-sm"
          >
            <span className={wished ? "text-red-500" : "text-[var(--mf-text-muted)]"}>{wished ? "♥" : "♡"}</span>
          </button>
        </div>

        {item.sampleListing ? (
          <span className="absolute bottom-2 left-2 bg-[#FFF8E6]/95 text-[#72551B] text-[9px] font-bold px-2 py-0.5 rounded-full">
            Demo Product – Not a Real Offer
          </span>
        ) : item.verified ? (
          <span className="absolute bottom-2 left-2 bg-emerald-700/95 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
            ✓ Verified seller
          </span>
        ) : null}
      </div>

      <div className="p-3 flex flex-col flex-1">
        <h3
          onClick={() => onOpen(item)}
          className="text-xs md:text-sm font-bold text-[var(--mf-text)] font-heading leading-snug line-clamp-2 cursor-pointer"
        >
          {item.title}
        </h3>
        <p className="text-[10px] text-[var(--mf-text-muted)] font-body mt-1 truncate">
          📍 {item.sampleListing ? `Example seller · ${item.location || "India"}` : `${item.seller} · ${item.location}`}
        </p>

        <div className="flex items-center gap-1 mt-1.5 text-[10px] text-[var(--mf-text-muted)]">
          {typeof item.rating === "number" && item.reviewsCount > 0 ? (
            <>
              <span className="text-[var(--mf-gold)]">★</span>
              <span className="font-bold text-[var(--mf-text)]">{item.rating.toFixed(1)}</span>
              <span>({item.reviewsCount})</span>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
          <span className="ml-auto font-semibold text-[var(--mf-accent)]">
            {item.sampleListing ? "Preview" : `${item.stock} left`}
          </span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2.5 border-t border-[var(--mf-border)]">
          <div>
            <span className="text-sm md:text-base font-extrabold text-[var(--mf-text)] font-heading">
              ₹{item.price}
            </span>
            <span className="text-[10px] text-[var(--mf-text-muted)]">/{item.unit}</span>
            {item.mrp > item.price && (
              <span className="text-[10px] text-[var(--mf-text-muted)] line-through ml-1 opacity-75">₹{item.mrp}</span>
            )}
          </div>

          {qty > 0 ? (
            <div className="flex items-center gap-1 bg-[var(--mf-surface-alt)] border border-[var(--mf-border)] rounded-full px-1 py-0.5">
              <button
                type="button"
                onClick={() => onDelta(item.id, -1)}
                aria-label="Decrease quantity"
                className="w-5 h-5 text-[var(--mf-text)] font-bold text-xs"
              >
                −
              </button>
              <span className="text-xs font-extrabold text-[var(--mf-text)] w-4 text-center">{qty}</span>
              <button
                type="button"
                onClick={() => onDelta(item.id, 1)}
                aria-label="Increase quantity"
                className="w-5 h-5 bg-[var(--mf-accent)] text-[var(--mf-accent-contrast)] rounded-full font-bold text-xs"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(item.id)}
              aria-label={`Add ${item.title} to cart`}
              className="w-8 h-8 rounded-full bg-[var(--mf-accent)] hover:bg-[var(--mf-accent-hover)] text-[var(--mf-accent-contrast)] text-base font-bold flex items-center justify-center active:scale-95 transition-all"
            >
              +
            </button>
          )}
        </div>
      </div>
    </LiftCard>
  );
}
