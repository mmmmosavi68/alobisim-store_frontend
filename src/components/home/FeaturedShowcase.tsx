"use client";

import { useState } from "react";
import {
  BatteryCharging,
  Check,
  Eye,
  Heart,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Zap,
} from "lucide-react";
import Link from "@/lib/router";
import type { ProductRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";
import { useStore } from "@/context/StoreContext";
import SectionHeading from "@/components/ui/SectionHeading";
import MagneticButton from "@/components/ui/MagneticButton";
import ProductCard from "@/components/ui/ProductCard";
import Reveal from "@/components/ui/Reveal";
import InteractiveProduct from "@/components/product-visualization/InteractiveProduct";

export default function FeaturedShowcase({
  products,
}: {
  products: ProductRow[];
}) {
  const { t, pick, fmt, fmtPrice } = useLang();
  const home = useHomeContent();
  const {
    addToCart,
    setCartOpen,
    toggleWishlist,
    isWishlisted,
    setQuickViewProduct,
  } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const featured = products.filter((p) => p.isFeatured);
  // Showcase a distinct product from the Hero (e.g. Kenwood TK-7302 or Motorola T82 Extreme)
  const lead =
    featured.find((p) => p.slug === "kenwood-tk7302-mobile") ||
    featured[1] ||
    featured[0] ||
    products[0];
  const supporting = featured.filter((p) => p.id !== lead?.id).slice(0, 3);

  if (!lead) return null;

  const leadName = pick(lead.nameFa, lead.nameEn, lead.nameAr);
  const leadShort = pick(lead.shortFa, lead.shortEn, lead.shortAr);
  const wishlisted = isWishlisted(lead.id);

  const handleLeadAdd = () => {
    addToCart(lead, undefined, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section className="relative px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={home.featuredEyebrow}
            title={home.featuredTitle}
            sub={home.featuredSub}
          />
          <Reveal delay={0.15}>
            <MagneticButton href="/shop" variant="ghost">
              {home.featuredAll}
            </MagneticButton>
          </Reveal>
        </div>

        {/* Asymmetric Editorial Bento Grid: 1 Interactive 3D Lead Flagship + 3 Curated Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-6 lg:row-span-2">
            <article className="surface-card flex h-full flex-col overflow-hidden rounded-[2rem] border border-[var(--border-strong)] p-4 sm:p-5">
              {/* Interactive 3D Product Presentation Stage */}
              <InteractiveProduct
                productName={leadName}
                subtitle={`${lead.brandName} · ${lead.freqBand}`}
                specBadge={`${lead.powerOutput} · ${lead.ipRating}`}
                image={lead.imagePrimary}
                accent="emerald"
                effects="spectrum-arc"
                autoRotate
                floating
                interactive
                showControls
                showTelemetry
                href={`/product/${lead.slug}`}
                inspectLabel={t.product.viewDetails}
                heightClass="h-[340px] sm:h-[390px]"
              />

              {/* Preserved Editorial Details & Commerce Controls */}
              <div className="flex flex-1 flex-col pt-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-latin font-extrabold uppercase tracking-wider text-[var(--accent)]">
                    {lead.brandName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {lead.discountPercent && (
                      <span className="font-mono rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-400">
                        -{fmt(lead.discountPercent)}%
                      </span>
                    )}
                    {lead.licenseFree && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-2)]">
                        <ShieldCheck className="size-3" />
                        {t.product.licenseFree}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/product/${lead.slug}`}
                  className="mt-2 block text-lg font-extrabold text-[var(--fg)] transition-colors hover:text-[var(--accent)] sm:text-xl"
                >
                  {leadName}
                </Link>

                <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--muted)] sm:text-sm">
                  {leadShort}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[11px] font-semibold text-[var(--fg)]">
                    <Radio className="size-3 text-[var(--accent)]" />
                    {lead.freqBand}
                  </span>
                  <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[11px] font-semibold text-[var(--fg)]">
                    <Zap className="size-3 text-[var(--accent)]" />
                    {lead.powerOutput}
                  </span>
                  <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[11px] font-semibold text-[var(--fg)]">
                    <BatteryCharging className="size-3 text-[var(--accent-2)]" />
                    {lead.rangeKm}
                  </span>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                  <div>
                    {lead.originalPrice && (
                      <div className="text-xs text-[var(--muted)] line-through">
                        {fmtPrice(lead.originalPrice)}
                      </div>
                    )}
                    <div className="text-xl font-black text-[var(--fg)]">
                      {fmtPrice(lead.price)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleWishlist(lead)}
                      aria-label={wishlisted ? t.product.removeWishlist : t.product.addWishlist}
                      className={`glass grid size-10 place-items-center rounded-full transition ${
                        wishlisted
                          ? "border-rose-500/60 bg-rose-500/15 text-rose-400"
                          : "text-[var(--fg)] hover:border-[var(--accent)]"
                      }`}
                    >
                      <Heart
                        className={`size-4 ${wishlisted ? "fill-rose-400" : ""}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(lead)}
                      aria-label={t.product.quickView}
                      className="glass grid size-10 place-items-center rounded-full text-[var(--fg)] transition hover:border-[var(--accent)]"
                    >
                      <Eye className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleLeadAdd();
                        setCartOpen(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] px-5 py-2.5 text-xs font-extrabold text-[var(--accent-fg)] shadow-lg transition hover:opacity-95"
                    >
                      {justAdded ? (
                        <>
                          <Check className="size-4" />
                          {t.product.added}
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="size-4" />
                          {t.product.addToCart}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6">
            {supporting.slice(0, 2).map((p, idx) => (
              <Reveal key={p.id} delay={0.1 + idx * 0.08}>
                <ProductCard product={p} />
              </Reveal>
            ))}
            {supporting[2] && (
              <Reveal delay={0.26} className="sm:col-span-2">
                <ProductCard product={supporting[2]} featured />
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
