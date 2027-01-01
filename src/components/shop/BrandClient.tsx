"use client";

import Link from "@/lib/router";
import { Award } from "lucide-react";
import type { ProductRow } from "@/types/store";
import { BRANDS, type BrandMeta } from "@/data/catalog";
import { useLang } from "@/i18n/LanguageContext";
import SplitWords from "@/components/ui/SplitWords";
import Reveal from "@/components/ui/Reveal";
import ProductCard from "@/components/ui/ProductCard";

export default function BrandClient({
  brand,
  products,
  brands = BRANDS,
}: {
  brand: BrandMeta;
  products: ProductRow[];
  brands?: BrandMeta[];
}) {
  const { pick } = useLang();

  return (
    <div className="pb-20">
      {/* UNIQUE BRAND HERO: Oversized Architectural Outline Typography Atelier */}
      <section className="relative overflow-hidden border-b border-[var(--border)] px-6 pb-16 pt-32 md:pt-40">
        <div
          aria-hidden
          className="text-outline font-latin pointer-events-none absolute -bottom-8 end-6 select-none text-[clamp(5rem,18vw,14rem)] font-black uppercase leading-none opacity-45"
        >
          {brand.name}
        </div>

        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="glass font-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--accent)]">
              <Award className="size-3.5" />
              EST. {brand.founded} · {pick(brand.originFa, brand.originEn, brand.originAr)}
            </span>
            <span className="font-mono rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--accent-2)]">
              {brand.specialty}
            </span>
          </div>

          <h1 className="display mt-5 text-[clamp(2.3rem,5.2vw,4.3rem)] font-black text-[var(--fg)]">
            <SplitWords text={`${brand.name} — *${pick(brand.taglineFa, brand.taglineEn, brand.taglineAr)}*`} />
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-8 text-[var(--muted)] sm:text-base">
            {pick(brand.descFa, brand.descEn, brand.descAr)}
          </p>

          {/* Brand Switcher */}
          <div className="mt-9 flex flex-wrap gap-2">
            {brands.map((b) => (
              <Link
                key={b.slug}
                href={`/brand/${b.slug}`}
                className={`font-latin rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  b.slug === brand.slug
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "glass text-[var(--fg)] hover:border-[var(--accent)]"
                }`}
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Catalog */}
      <section className="mx-auto mt-12 max-w-7xl px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, idx) => (
            <Reveal key={p.id} delay={(idx % 3) * 0.08}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
