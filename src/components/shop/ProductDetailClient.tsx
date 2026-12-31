"use client";

import { useMemo, useState } from "react";
import Link from "@/lib/router";
import {
  BatteryCharging,
  Check,
  Heart,
  Info,
  Minus,
  Plus,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { ProductRow } from "@/types/store";
import { getCategoryBySlug } from "@/data/catalog";
import { useLang } from "@/i18n/LanguageContext";
import { useStore } from "@/context/StoreContext";
import MagneticButton from "@/components/ui/MagneticButton";
import ProductCard from "@/components/ui/ProductCard";
import Reveal from "@/components/ui/Reveal";
import GlassCard from "@/components/ui/GlassCard";
import InteractiveProduct from "@/components/product-visualization/InteractiveProduct";

export default function ProductDetailClient({
  product,
  related,
}: {
  product: ProductRow;
  related: ProductRow[];
}) {
  const { t, pick, fmt, fmtPrice } = useLang();
  const { addToCart, setCartOpen, toggleWishlist, isWishlisted } = useStore();

  const [activeImg, setActiveImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variantsJson?.[0]?.id || "std"
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const images = [product.imagePrimary, product.imageSecondary].filter(Boolean);
  const variants = product.variantsJson || [];
  const currentVariant =
    variants.find((v) => v.id === selectedVariant) || variants[0];
  const finalUnitPrice = product.price + (currentVariant?.priceDelta || 0);
  const outOfStock = product.stock <= 0;

  const cat = getCategoryBySlug(product.categorySlug);
  const name = pick(product.nameFa, product.nameEn, product.nameAr);
  const short = pick(product.shortFa, product.shortEn, product.shortAr);
  const desc = pick(product.descFa, product.descEn, product.descAr);
  const wishlisted = isWishlisted(product.id);

  // Dynamic specifications renderer: combines RF hardware metadata + dynamic backend/product specsJson rows
  const dynamicSpecs = useMemo(() => {
    const coreRows = [
      { label: t.product.freq, value: product.freqBand },
      { label: t.product.power, value: product.powerOutput },
      { label: t.product.channels, value: `${fmt(product.channels)} CH` },
      { label: t.product.range, value: product.rangeKm },
      { label: t.product.battery, value: `${product.batteryMah} mAh` },
      { label: t.product.ip, value: product.ipRating },
      { label: t.product.modulation, value: product.modulation },
    ].filter((r) => Boolean(r.value));

    const extraRows = (product.specsJson || []).map((row) => ({
      label: pick(row.labelFa, row.labelEn, row.labelAr),
      value: pick(row.valueFa, row.valueEn, row.valueAr),
    }));

    return [...coreRows, ...extraRows];
  }, [product, t, pick, fmt]);

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(product, currentVariant?.id, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-7xl px-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--muted)]"
        >
          <Link href="/" className="hover:text-[var(--accent)]">
            {t.nav.home}
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[var(--accent)]">
            {t.nav.shop}
          </Link>
          {cat && (
            <>
              <span>/</span>
              <Link
                href={`/category/${cat.slug}`}
                className="hover:text-[var(--accent)]"
              >
                {pick(cat.nameFa, cat.nameEn, cat.nameAr)}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[var(--fg)]">{name}</span>
        </nav>

        {/* HARDWARE INSPECTION STAGE */}
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Primary View uses InteractiveProduct Spatial 3D; Secondary View renders clean 2D Gallery */}
          <div className="lg:col-span-6">
            {activeImg === 0 ? (
              <InteractiveProduct
                productName={name}
                subtitle={`${product.brandName} · ${product.sku}`}
                specBadge={`${product.freqBand} · ${product.modulation} · ${product.ipRating}`}
                image={images[0]}
                secondaryImage={images[1]}
                accent={
                  product.categorySlug === "marine"
                    ? "sky"
                    : product.categorySlug === "dmr"
                      ? "emerald"
                      : "amber"
                }
                effects={
                  product.categorySlug === "marine"
                    ? "beacon-rings"
                    : product.categorySlug === "dmr"
                      ? "spectrum-arc"
                      : "rf-waves"
                }
                autoRotate
                floating
                interactive
                showControls
                showTelemetry
                heightClass="aspect-square w-full min-h-[340px]"
              />
            ) : (
              <div
                className="relative flex aspect-square min-h-[340px] w-full items-center justify-center overflow-hidden rounded-[2.25rem] border border-[var(--border-strong)] p-6 shadow-2xl"
                style={{ background: "var(--card-img-bg)" }}
              >
                <img
                  src={images[activeImg]}
                  alt={`${name} — ${t.product.secondaryView}`}
                  className="max-h-full w-full rounded-2xl object-contain transition-transform duration-500 hover:scale-105"
                />
                <span className="font-mono absolute bottom-4 start-4 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs text-amber-300 backdrop-blur-md">
                  {t.product.secondaryView}
                </span>
              </div>
            )}

            {/* Thumbnail Switcher */}
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                {images.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={`flex items-center gap-3 rounded-2xl border p-2.5 text-start transition ${
                      activeImg === idx
                        ? "border-[var(--accent)] bg-[var(--accent)]/10"
                        : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="size-14 rounded-xl bg-[#0d141b] object-cover"
                    />
                    <span className="text-xs font-bold text-[var(--fg)]">
                      {idx === 0 ? t.product.primaryView : t.product.secondaryView}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Specifications & Purchase Console */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Link
                  href={`/brand/${product.brandSlug}`}
                  className="font-latin rounded-full bg-[var(--accent)]/15 px-3.5 py-1 text-xs font-black uppercase tracking-widest text-[var(--accent)]"
                >
                  {product.brandName}
                </Link>
                <span className="font-mono text-xs text-[var(--muted)]">
                  {t.product.sku}: {product.sku}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-bold">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                <span className="font-mono text-[var(--fg)]">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[var(--muted)]">
                  ({fmt(product.reviewCount)} {t.product.reviews})
                </span>
              </div>
            </div>

            <h1 className="display mt-4 text-2xl font-black text-[var(--fg)] sm:text-3xl md:text-4xl">
              {name}
            </h1>

            <p className="mt-3 text-sm leading-7 text-[var(--muted)] sm:text-base">
              {short}
            </p>

            {/* Stock Availability Badge */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-bold">
              <span
                className={`size-2 rounded-full ${
                  outOfStock
                    ? "bg-rose-500"
                    : product.stock <= 5
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--accent-2)]"
                }`}
              />
              <span>
                {outOfStock
                  ? t.product.outOfStock
                  : `${product.stock <= 5 ? t.product.lowStock : t.product.inStock} · ${fmt(product.stock)} ${t.product.stockUnits}`}
              </span>
            </div>

            {/* Quick RF KPI Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="text-[11px] text-[var(--muted)]">
                  {t.product.power}
                </div>
                <div className="font-mono mt-1 flex items-center gap-1.5 text-sm font-black text-[var(--fg)]">
                  <Zap className="size-3.5 text-[var(--accent)]" />
                  {product.powerOutput}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="text-[11px] text-[var(--muted)]">
                  {t.product.range}
                </div>
                <div className="font-mono mt-1 text-sm font-black text-[var(--fg)]">
                  {product.rangeKm}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="text-[11px] text-[var(--muted)]">
                  {t.product.channels}
                </div>
                <div className="font-mono mt-1 text-sm font-black text-[var(--fg)]">
                  {fmt(product.channels)} CH
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="text-[11px] text-[var(--muted)]">
                  {t.product.battery}
                </div>
                <div className="font-mono mt-1 flex items-center gap-1.5 text-sm font-black text-[var(--fg)]">
                  <BatteryCharging className="size-3.5 text-[var(--accent-2)]" />
                  {product.batteryMah} mAh
                </div>
              </div>
            </div>

            {/* Pricing Block */}
            <div className="mt-7 flex flex-wrap items-baseline gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div>
                {product.originalPrice && (
                  <div className="text-xs text-[var(--muted)] line-through">
                    {fmtPrice(product.originalPrice + (currentVariant?.priceDelta || 0))}
                  </div>
                )}
                <div className="text-2xl font-black text-[var(--fg)] sm:text-3xl">
                  {fmtPrice(finalUnitPrice)}
                </div>
              </div>

              {product.discountPercent && (
                <span className="font-mono rounded-full bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-400">
                  -{fmt(product.discountPercent)}%
                </span>
              )}

              {product.licenseFree && (
                <span className="ms-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-[var(--accent-2)]">
                  <ShieldCheck className="size-4" />
                  {t.product.licenseFree}
                </span>
              )}
            </div>

            {/* Variant / Kit Selector */}
            {variants.length > 0 && (
              <div className="mt-6">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                  {t.product.variantSelect}
                </div>
                <div className="mt-3 grid gap-2.5">
                  {variants.map((v) => {
                    const active = currentVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v.id)}
                        className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-start text-xs font-bold transition sm:text-sm ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--fg)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span>{pick(v.labelFa, v.labelEn, v.labelAr)}</span>
                        <span className="font-mono text-xs text-[var(--accent)]">
                          {v.priceDelta > 0 ? `+${fmtPrice(v.priceDelta)}` : "✓"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity + Magnetic Add To Cart */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="glass inline-flex items-center rounded-full px-2 py-1.5">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid size-9 place-items-center rounded-full text-[var(--fg)] hover:bg-[var(--surface-2)] disabled:opacity-40"
                >
                  <Minus className="size-4" />
                </button>
                <span className="font-mono min-w-10 text-center text-sm font-black">
                  {fmt(qty)}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="grid size-9 place-items-center rounded-full text-[var(--fg)] hover:bg-[var(--surface-2)] disabled:opacity-40"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <MagneticButton
                onClick={handleAdd}
                disabled={outOfStock}
                variant={added ? "emerald" : "primary"}
                size="lg"
                arrow={false}
                className="flex-1 min-w-[200px]"
              >
                {outOfStock ? (
                  t.product.outOfStock
                ) : added ? (
                  <>
                    <Check className="size-5" />
                    {t.product.added}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="size-5" />
                    {t.product.addToCart}
                  </>
                )}
              </MagneticButton>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={
                  wishlisted ? t.product.removeWishlist : t.product.addWishlist
                }
                className={`glass grid size-13 place-items-center rounded-full transition ${
                  wishlisted
                    ? "border-rose-400 bg-rose-500/15 text-rose-400"
                    : "text-[var(--fg)] hover:border-[var(--accent)]"
                }`}
              >
                <Heart className={`size-5 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            {added && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="text-xs font-extrabold text-[var(--accent-2)] underline"
                >
                  {t.nav.cart} →
                </button>
              </div>
            )}

            {/* Guarantees */}
            <div className="mt-8 grid gap-3 border-t border-[var(--border)] pt-6 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, label: t.product.guarantee1 },
                { icon: Radio, label: t.product.guarantee2 },
                { icon: Truck, label: t.product.guarantee3 },
              ].map((g, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 text-xs font-semibold text-[var(--muted)]"
                >
                  <g.icon className="size-4 shrink-0 text-[var(--accent)]" />
                  <span>{g.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Technical Specs Table + Field Performance + Shipping/Reviews */}
        <div className="mt-20 grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <GlassCard className="p-6 sm:p-8" tilt={0}>
              <h2 className="text-xl font-black text-[var(--fg)]">
                {t.product.specsTitle}
              </h2>
              <p className="mt-1.5 text-xs text-[var(--muted)]">
                {t.product.specsSubtitle}
              </p>
              <div className="mt-6 divide-y divide-[var(--border)]">
                {dynamicSpecs.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-2"
                  >
                    <span className="text-xs font-bold text-[var(--muted)]">
                      {row.label}
                    </span>
                    <span className="text-xs font-extrabold text-[var(--fg)] sm:text-sm">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </Reveal>

          <Reveal delay={0.12} className="space-y-6 lg:col-span-5">
            <GlassCard className="p-6 sm:p-8" tilt={0}>
              <h2 className="text-xl font-black text-[var(--fg)]">
                {t.product.descTitle}
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[var(--muted)]">
                {desc}
              </p>
            </GlassCard>

            <GlassCard className="p-6" tilt={0}>
              <div className="flex items-center gap-2.5 text-sm font-black text-[var(--fg)]">
                <Truck className="size-4 text-[var(--accent)]" />
                <span>{t.product.shippingTitle}</span>
              </div>
              <p className="mt-2.5 text-xs leading-6 text-[var(--muted)]">
                {t.product.shippingExpress}
              </p>
              <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                {t.product.warrantyNote}
              </p>
            </GlassCard>

            <GlassCard className="p-6" tilt={0}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-[var(--fg)]">
                  {t.product.reviewsTitle}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 font-mono text-xs font-bold text-amber-400">
                  <Star className="size-3.5 fill-amber-400" />
                  {product.rating.toFixed(1)} · {fmt(product.reviewCount)}
                </span>
              </div>
              <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-[var(--muted)]">
                <Info className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                <span>{t.product.reviewsPendingBackend}</span>
              </p>
            </GlassCard>
          </Reveal>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-24">
            <h2 className="text-2xl font-black text-[var(--fg)]">
              {t.product.relatedTitle}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
