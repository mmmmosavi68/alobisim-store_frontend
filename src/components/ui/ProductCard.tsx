"use client";

import { useState } from "react";
import Link from "@/lib/router";
import {
  Check,
  Eye,
  Heart,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Zap,
  BatteryCharging,
} from "lucide-react";
import type { ProductRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import { useStore } from "@/context/StoreContext";
import { useTilt } from "@/hooks/useTilt";
import { cn } from "@/lib/utils";

interface Props {
  product: ProductRow;
  featured?: boolean;
  rank?: number;
  className?: string;
}

export default function ProductCard({
  product,
  featured = false,
  rank,
  className,
}: Props) {
  const { t, pick, fmt, fmtPrice } = useLang();
  const {
    addToCart,
    setCartOpen,
    toggleWishlist,
    isWishlisted,
    setQuickViewProduct,
  } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const tilt = useTilt<HTMLElement>(featured ? 3 : 4.5);

  const name = pick(product.nameFa, product.nameEn, product.nameAr);
  const short = pick(product.shortFa, product.shortEn, product.shortAr);
  const wishlisted = isWishlisted(product.id);

  const outOfStock = product.stock <= 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, undefined, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article
      ref={tilt.ref}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      data-cursor
      className={cn(
        "spot surface-card group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] transition-all duration-500 hover:border-[var(--accent)]/45",
        className
      )}
    >
      {/* Visual Stage */}
      <Link
        href={`/product/${product.slug}`}
        className={cn(
          "relative block overflow-hidden",
          featured ? "aspect-[16/11] lg:aspect-[16/10]" : "aspect-[4/3.6]"
        )}
        style={{ background: "var(--card-img-bg)" }}
      >
        {/* Subtle technical grid inside product stage */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(245,158,11,0.35) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        {/* Primary product image */}
        <img
          src={product.imagePrimary}
          alt={name}
          loading="lazy"
          className="relative z-[1] h-full w-full object-cover transition-all duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.06] md:group-hover:opacity-0"
        />

        {/* Secondary image crossfade on desktop hover */}
        <img
          src={product.imageSecondary}
          alt={`${name} — ${t.product.secondaryView}`}
          loading="lazy"
          className="pointer-events-none absolute inset-0 z-[1] hidden h-full w-full scale-105 object-cover opacity-0 transition-all duration-700 ease-[var(--ease-expo)] md:block md:group-hover:scale-100 md:group-hover:opacity-100"
        />

        {/* Atmospheric bottom vignette */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-[#070b0e]/85 via-[#070b0e]/30 to-transparent"
        />

        {/* Animated RF corner reticle on hover */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-3 z-[2] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        >
          <span className="absolute start-0 top-0 h-3 w-3 border-s-2 border-t-2 border-[var(--accent)]/80" />
          <span className="absolute end-0 top-0 h-3 w-3 border-e-2 border-t-2 border-[var(--accent)]/80" />
          <span className="absolute bottom-0 start-0 h-3 w-3 border-b-2 border-s-2 border-[var(--accent-2)]/80" />
          <span className="absolute bottom-0 end-0 h-3 w-3 border-b-2 border-e-2 border-[var(--accent-2)]/80" />
        </div>

        {/* Top badges */}
        <div className="absolute inset-x-3.5 top-3.5 z-[3] flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {rank !== undefined && (
              <span className="font-latin inline-flex items-center rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-black text-[var(--accent-fg)] shadow-lg">
                #0{rank}
              </span>
            )}
            {product.discountPercent ? (
              <span className="font-latin inline-flex items-center rounded-full bg-[#ef4444] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md">
                -{fmt(product.discountPercent)}%
              </span>
            ) : product.isNewArrival ? (
              <span className="inline-flex items-center rounded-full bg-[var(--accent-2)] px-2.5 py-1 text-[11px] font-extrabold text-[#070b0e] shadow-md">
                {pick("جدید", "NEW", "جديد")}
              </span>
            ) : null}

            {product.licenseFree && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-950/75 px-2.5 py-1 text-[10px] font-bold text-emerald-300 backdrop-blur-md">
                <ShieldCheck className="size-3" />
                {pick("بدون مجوز", "License-Free", "بدون ترخيص")}
              </span>
            )}
          </div>

          {/* Quick action buttons (always tappable on mobile, slide in smoothly on desktop) */}
          <div className="flex items-center gap-1.5 transition-all duration-300 md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={wishlisted ? t.product.removeWishlist : t.product.addWishlist}
              className={cn(
                "grid size-9 place-items-center rounded-full border backdrop-blur-md transition-colors",
                wishlisted
                  ? "border-rose-400/60 bg-rose-500/90 text-white"
                  : "border-white/20 bg-black/55 text-white hover:border-[var(--accent)] hover:text-[var(--accent)]"
              )}
            >
              <Heart className={cn("size-4", wishlisted && "fill-current")} />
            </button>
            <button
              type="button"
              onClick={handleQuickView}
              aria-label={t.product.quickView}
              className="grid size-9 place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Eye className="size-4" />
            </button>
          </div>
        </div>

        {/* Bottom frequency pill overlaid inside dark image stage */}
        <div className="absolute inset-x-3.5 bottom-3 z-[3] flex items-center justify-between text-[11px] font-medium text-slate-200">
          <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 backdrop-blur-md">
            <Radio className="size-3 text-amber-400" />
            {product.freqBand.split(" ")[0]} · {product.powerOutput}
          </span>
          <span className="font-mono rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-emerald-300 backdrop-blur-md">
            {product.ipRating}
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="relative z-[2] flex flex-1 flex-col p-5">
        {/* Brand + Stock Availability */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <Link
            href={`/brand/${product.brandSlug}`}
            className="font-latin font-bold uppercase tracking-[0.14em] text-[var(--accent)] hover:underline"
          >
            {product.brandName}
          </Link>
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--muted)]">
            <span
              className={cn(
                "size-1.5 rounded-full",
                outOfStock
                  ? "bg-rose-500"
                  : product.stock > 5
                    ? "bg-[var(--accent-2)]"
                    : "bg-[var(--accent)]"
              )}
            />
            {outOfStock
              ? t.product.outOfStock
              : product.stock > 5
                ? t.product.inStock
                : t.product.lowStock}
          </span>
        </div>

        {/* Title */}
        <Link href={`/product/${product.slug}`} className="mt-2 block">
          <h3
            className={cn(
              "font-extrabold leading-snug text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]",
              featured ? "text-lg sm:text-xl" : "text-base"
            )}
          >
            {name}
          </h3>
        </Link>

        {/* Short description (shown on featured or compactly) */}
        <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-[var(--muted)]">
          {short}
        </p>

        {/* Meaningful Choreographed Technical Spec Drawer:
            Visible directly on mobile (<md), revealed with smooth height expansion on desktop hover! */}
        <div className="mt-3 grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-expo)] md:grid-rows-[0fr] md:opacity-0 md:group-hover:grid-rows-[1fr] md:group-hover:opacity-100 md:group-focus-within:grid-rows-[1fr] md:group-focus-within:opacity-100">
          <div className="overflow-hidden">
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[11px]">
              <div className="flex flex-col">
                <span className="text-[10px] text-[var(--muted)]">{t.product.range}</span>
                <span className="font-mono font-bold text-[var(--fg)] flex items-center gap-1">
                  <Zap className="size-3 text-[var(--accent)] shrink-0" />
                  {product.rangeKm}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-[var(--muted)]">{t.product.channels}</span>
                <span className="font-mono font-bold text-[var(--fg)]">
                  {fmt(product.channels)} CH
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-[var(--muted)]">{t.product.battery}</span>
                <span className="font-mono font-bold text-[var(--fg)] flex items-center gap-1">
                  <BatteryCharging className="size-3 text-[var(--accent-2)] shrink-0" />
                  {product.batteryMah}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Price & Action Footer */}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-[var(--border)] pt-4 mt-4">
          <div>
            {product.originalPrice && (
              <div className="text-[11px] text-[var(--muted)] line-through">
                {fmtPrice(product.originalPrice)}
              </div>
            )}
            <div className="text-base font-black text-[var(--fg)] sm:text-lg">
              {fmtPrice(product.price)}
            </div>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-all duration-300 active:scale-95 disabled:opacity-45 disabled:pointer-events-none",
              justAdded
                ? "bg-[var(--accent-2)] text-[#070b0e]"
                : "bg-[var(--surface-2)] text-[var(--fg)] border border-[var(--border-strong)] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
            )}
          >
            {outOfStock ? (
              t.product.outOfStock
            ) : justAdded ? (
              <>
                <Check className="size-3.5" />
                {t.product.added}
              </>
            ) : (
              <>
                <ShoppingBag className="size-3.5" />
                {t.product.addToCart}
              </>
            )}
          </button>
        </div>

        {justAdded && (
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="mt-2 text-start text-[11px] font-bold text-[var(--accent-2)] underline"
          >
            {t.nav.cart} →
          </button>
        )}
      </div>
    </article>
  );
}
