"use client";

import Link from "@/lib/router";
import { ArrowUpRight, Radio } from "lucide-react";
import type { CategoryMeta } from "@/data/catalog";
import type { ProductRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

const ACCENT_STYLES: Record<"amber" | "emerald" | "ice", string> = {
  amber: "from-amber-500/20 via-transparent to-transparent border-amber-500/25 text-[var(--accent)]",
  emerald: "from-emerald-500/20 via-transparent to-transparent border-emerald-500/25 text-[var(--accent-2)]",
  ice: "from-sky-500/20 via-transparent to-transparent border-sky-500/25 text-[var(--accent-3)]",
};

export default function CategoryShowcase({
  products,
  categories,
}: {
  products: ProductRow[];
  categories: CategoryMeta[];
}) {
  const { t, pick, fmt } = useLang();
  const home = useHomeContent();

  // Asymmetric bento layout: 2 featured wide categories + 6 varied grid cards
  const leadCategories = categories.slice(0, 2);
  const secondaryCategories = categories.slice(2);

  const getCategoryProduct = (slug: string) =>
    products.find((p) => p.categorySlug === slug);

  const getCategoryCount = (slug: string) =>
    products.filter((p) => p.categorySlug === slug).length;

  return (
    <section className="relative px-6 py-20 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={home.catEyebrow}
            title={home.catTitle}
            sub={home.catSub}
          />
          <Link
            href="/shop"
            className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <span>{home.featuredAll}</span>
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Link>
        </div>

        {/* Row 1: Two Asymmetric Editorial Lead Category Panels */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {leadCategories.map((cat, idx) => {
            const sample = getCategoryProduct(cat.slug);
            const count = getCategoryCount(cat.slug);
            const spanCls = idx === 0 ? "lg:col-span-7" : "lg:col-span-5";
            return (
              <Reveal key={cat.slug} delay={idx * 0.1} className={spanCls}>
                <Link
                  href={`/category/${cat.slug}`}
                  className={`surface-card group relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br p-7 transition-all duration-500 hover:-translate-y-1 hover:border-[var(--accent)]/50 sm:p-8 ${ACCENT_STYLES[cat.accent]}`}
                >
                  <div className="relative z-10 max-w-md">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)]/90 px-3 py-1 text-[11px] font-bold">
                        <Radio className="size-3" />
                        {cat.freqLabel}
                      </span>
                      <span className="font-mono text-xs text-[var(--muted)]">
                        {fmt(count)} {t.shop.resultsCount}
                      </span>
                    </div>

                    <h3 className="mt-4 text-2xl font-black text-[var(--fg)] transition-colors group-hover:text-[var(--accent)] sm:text-3xl">
                      {pick(cat.nameFa, cat.nameEn, cat.nameAr)}
                    </h3>

                    <p className="mt-2.5 text-xs leading-7 text-[var(--muted)] sm:text-sm">
                      {pick(cat.descFa, cat.descEn, cat.descAr)}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex items-center gap-2 text-xs font-extrabold text-[var(--fg)] group-hover:text-[var(--accent)]">
                    <span>{home.catExplore}</span>
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
                  </div>

                  {sample && (
                    <img
                      src={sample.imagePrimary}
                      alt=""
                      loading="lazy"
                      className="pointer-events-none absolute -bottom-4 end-3 h-44 w-44 rounded-3xl object-cover opacity-80 shadow-2xl transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105 max-sm:opacity-25 sm:h-52 sm:w-52"
                    />
                  )}
                </Link>
              </Reveal>
            );
          })}
        </div>

        {/* Row 2: Six Sculpted Category Strips */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {secondaryCategories.map((cat, idx) => {
            const sample = getCategoryProduct(cat.slug);
            const count = getCategoryCount(cat.slug);
            return (
              <Reveal key={cat.slug} delay={0.05 * idx}>
                <Link
                  href={`/category/${cat.slug}`}
                  className="surface-card group flex items-center gap-4 rounded-[1.5rem] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/50"
                >
                  {sample ? (
                    <img
                      src={sample.imagePrimary}
                      alt={pick(cat.nameFa, cat.nameEn, cat.nameAr)}
                      loading="lazy"
                      className="size-20 shrink-0 rounded-2xl bg-[#0d141b] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]">
                      <Radio className="size-7" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                        {cat.freqLabel}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">
                        ({fmt(count)})
                      </span>
                    </div>
                    <h3 className="mt-1 truncate text-base font-extrabold text-[var(--fg)] group-hover:text-[var(--accent)]">
                      {pick(cat.nameFa, cat.nameEn, cat.nameAr)}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[var(--muted)]">
                      {pick(cat.descFa, cat.descEn, cat.descAr)}
                    </p>
                  </div>

                  <ArrowUpRight className="size-4 shrink-0 text-[var(--muted)] transition group-hover:text-[var(--accent)] rtl:-scale-x-100" />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
