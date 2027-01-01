"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link, { useNavigate, useSearchParams } from "@/lib/router";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Radio,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { ProductRow } from "@/types/store";
import { BRANDS, CATEGORIES, type BrandMeta, type CategoryMeta } from "@/data/catalog";
import { catalogService, type ProductQueryResult } from "@/services/catalogService";
import { useLang } from "@/i18n/LanguageContext";
import SplitWords from "@/components/ui/SplitWords";
import Reveal from "@/components/ui/Reveal";
import ProductCard from "@/components/ui/ProductCard";
import Blobs from "@/components/ui/Blobs";

const MAX_PRICE_CEIL = 22_000_000;
const PAGE_SIZE = 9;

type SortType = "featured" | "newest" | "price-asc" | "price-desc" | "rating";

export default function ShopClient({
  initialProducts,
  categories = CATEGORIES,
  brands = BRANDS,
}: {
  initialProducts: ProductRow[];
  categories?: CategoryMeta[];
  brands?: BrandMeta[];
}) {
  const { t, dir, pick, fmt, fmtPrice } = useLang();
  const searchParams = useSearchParams();
  const navigate = useNavigate();

  const category = searchParams.get("category") || "all";
  const brand = searchParams.get("brand") || "all";
  const modulation = searchParams.get("modulation") || "all";
  const inStockOnly = searchParams.get("inStock") === "true";
  const licenseOnly = searchParams.get("licenseFree") === "true";
  const discountedOnly = searchParams.get("discounted") === "true";
  const maxPrice = Number(searchParams.get("maxPrice")) || MAX_PRICE_CEIL;
  const query = searchParams.get("q") || "";
  const sort = (searchParams.get("sort") as SortType) || "featured";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(query);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProductQueryResult>(() => ({
    items: initialProducts.slice(0, PAGE_SIZE),
    total: initialProducts.length,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(initialProducts.length / PAGE_SIZE)),
    source: "local-fallback",
  }));

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const updateParams = useCallback(
    (patch: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (!v || v === "all" || v === "false") {
          next.delete(k);
        } else {
          next.set(k, v);
        }
      }
      if (resetPage && !("page" in patch)) {
        next.delete("page");
      }
      const qs = next.toString();
      navigate(qs ? `/shop?${qs}` : "/shop", { replace: true });
    },
    [searchParams, navigate]
  );

  // Debounce search text -> URL query parameter
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === query) return;
    const id = window.setTimeout(() => {
      updateParams({ q: trimmed || null });
    }, 220);
    return () => window.clearTimeout(id);
  }, [searchInput, query, updateParams]);

  // Execute catalog query whenever filter parameters change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    catalogService
      .queryProducts({
        q: query,
        category,
        brand,
        modulation,
        inStockOnly,
        licenseOnly,
        discountedOnly,
        maxPrice,
        sort,
        page,
        pageSize: PAGE_SIZE,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    query,
    category,
    brand,
    modulation,
    inStockOnly,
    licenseOnly,
    discountedOnly,
    maxPrice,
    sort,
    page,
  ]);

  const resetAll = () => {
    setSearchInput("");
    navigate("/shop", { replace: true });
  };

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (query) {
      chips.push({
        key: "q",
        label: `"${query}"`,
        clear: () => {
          setSearchInput("");
          updateParams({ q: null });
        },
      });
    }
    if (category !== "all") {
      const cat = categories.find((c) => c.slug === category);
      chips.push({
        key: "category",
        label: cat ? pick(cat.nameFa, cat.nameEn, cat.nameAr) : category,
        clear: () => updateParams({ category: null }),
      });
    }
    if (brand !== "all") {
      const b = brands.find((x) => x.slug === brand);
      chips.push({
        key: "brand",
        label: b ? b.name : brand,
        clear: () => updateParams({ brand: null }),
      });
    }
    if (modulation !== "all") {
      chips.push({
        key: "modulation",
        label: modulation,
        clear: () => updateParams({ modulation: null }),
      });
    }
    if (inStockOnly) {
      chips.push({
        key: "inStock",
        label: t.shop.inStockOnly,
        clear: () => updateParams({ inStock: null }),
      });
    }
    if (licenseOnly) {
      chips.push({
        key: "licenseFree",
        label: t.shop.licenseOnly,
        clear: () => updateParams({ licenseFree: null }),
      });
    }
    if (discountedOnly) {
      chips.push({
        key: "discounted",
        label: t.shop.discountedOnly,
        clear: () => updateParams({ discounted: null }),
      });
    }
    if (maxPrice < MAX_PRICE_CEIL) {
      chips.push({
        key: "maxPrice",
        label: `≤ ${fmtPrice(maxPrice)}`,
        clear: () => updateParams({ maxPrice: null }),
      });
    }
    return chips;
  }, [
    query,
    category,
    brand,
    modulation,
    inStockOnly,
    licenseOnly,
    discountedOnly,
    maxPrice,
    pick,
    t,
    fmtPrice,
    updateParams,
  ]);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--fg)]">
          <SlidersHorizontal className="size-4 text-[var(--accent)]" />
          {t.shop.filters}
        </span>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
        >
          <RotateCcw className="size-3" />
          {t.shop.resetFilters}
        </button>
      </div>

      {/* Category */}
      <div>
        <div className="text-xs font-bold text-[var(--muted)]">
          {t.shop.category}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              category === "all"
                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--fg)] hover:border-[var(--accent)]"
            }`}
          >
            {t.shop.allCategories}
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => updateParams({ category: c.slug })}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                category === c.slug
                  ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--fg)] hover:border-[var(--accent)]"
              }`}
            >
              {pick(c.nameFa, c.nameEn, c.nameAr)}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <div className="text-xs font-bold text-[var(--muted)]">
          {t.shop.brand}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ brand: null })}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              brand === "all"
                ? "bg-[var(--accent-2)] text-[#070b0e]"
                : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--fg)]"
            }`}
          >
            {t.shop.allBrands}
          </button>
          {brands.map((b) => (
            <button
              key={b.slug}
              type="button"
              onClick={() => updateParams({ brand: b.slug })}
              className={`font-latin rounded-full px-3 py-1.5 text-xs font-bold transition ${
                brand === b.slug
                  ? "bg-[var(--accent-2)] text-[#070b0e]"
                  : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--fg)]"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Modulation */}
      <div>
        <div className="text-xs font-bold text-[var(--muted)]">
          {t.shop.modulation}
        </div>
        <select
          value={modulation}
          onChange={(e) =>
            updateParams({ modulation: e.target.value === "all" ? null : e.target.value })
          }
          className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 py-2.5 text-xs font-bold text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="all">{t.shop.allModulations}</option>
          <option value="DMR">DMR Digital</option>
          <option value="Analog">Analog FM</option>
          <option value="PMR446">PMR446</option>
          <option value="Marine">Marine VHF</option>
        </select>
      </div>

      {/* Max Price Slider */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[var(--muted)]">{t.shop.maxPrice}</span>
          <span className="text-[var(--fg)]">{fmtPrice(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={1500000}
          max={MAX_PRICE_CEIL}
          step={500000}
          value={maxPrice}
          onChange={(e) => {
            const val = Number(e.target.value);
            updateParams({
              maxPrice: val >= MAX_PRICE_CEIL ? null : String(val),
            });
          }}
          className="mt-3 w-full accent-[var(--accent)]"
        />
      </div>

      {/* Availability & Toggles */}
      <div className="space-y-2.5 border-t border-[var(--border)] pt-4">
        <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[var(--fg)]">
          <span>{t.shop.inStockOnly}</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              updateParams({ inStock: e.target.checked ? "true" : null })
            }
            className="size-4 accent-[var(--accent-2)]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[var(--fg)]">
          <span>{t.shop.licenseOnly}</span>
          <input
            type="checkbox"
            checked={licenseOnly}
            onChange={(e) =>
              updateParams({ licenseFree: e.target.checked ? "true" : null })
            }
            className="size-4 accent-[var(--accent-2)]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[var(--fg)]">
          <span>{t.shop.discountedOnly}</span>
          <input
            type="checkbox"
            checked={discountedOnly}
            onChange={(e) =>
              updateParams({ discounted: e.target.checked ? "true" : null })
            }
            className="size-4 accent-[var(--accent)]"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="pb-20">
      {/* Catalog Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] px-6 pb-14 pt-32 md:pt-40">
        <Blobs variant="c" className="opacity-60" />
        <div aria-hidden className="topo-grid absolute inset-0" />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 flex h-28 items-end justify-center gap-1.5 opacity-25 px-6"
        >
          {Array.from({ length: 36 }).map((_, i) => (
            <span
              key={i}
              className="anim-rise block w-1.5 rounded-t-full bg-gradient-to-t from-[var(--accent)] to-[var(--accent-2)]"
              style={{
                height: `${24 + ((i * 19) % 72)}%`,
                animationDelay: `${(i % 9) * 0.22}s`,
              }}
            />
          ))}
        </div>

        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="font-mono inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-3.5 py-1.5 text-[11px] font-bold text-[var(--accent)] backdrop-blur-md">
                <Radio className="size-3.5" />
                {t.shop.eyebrow}
              </span>
              <h1 className="display mt-4 text-[clamp(2rem,4.8vw,3.8rem)] font-black text-[var(--fg)]">
                <SplitWords text={t.shop.title} />
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
                {t.shop.sub}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
              {categories.slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="glass rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {pick(c.nameFa, c.nameEn, c.nameAr)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Workspace */}
      <section className="mx-auto mt-10 max-w-7xl px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-3">
            <div className="glass flex flex-1 max-w-md items-center gap-2.5 rounded-full px-4 py-2.5">
              <Search className="size-4 text-[var(--accent)]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.nav.search}
                className="w-full bg-transparent text-xs font-medium text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none sm:text-sm"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    updateParams({ q: null });
                  }}
                  className="text-[var(--muted)] hover:text-[var(--fg)]"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen((v) => !v)}
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-[var(--fg)] lg:hidden"
            >
              <Filter className="size-3.5 text-[var(--accent)]" />
              {t.shop.filters}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-[var(--muted)]">
              <strong className="font-mono text-[var(--fg)]">
                {fmt(result.total)}
              </strong>{" "}
              {t.shop.resultsCount}
            </span>

            <select
              value={sort}
              onChange={(e) =>
                updateParams({
                  sort: e.target.value === "featured" ? null : e.target.value,
                })
              }
              aria-label={t.shop.sortLabel}
              className="glass rounded-full px-4 py-2.5 text-xs font-bold text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="featured">{t.shop.sortFeatured}</option>
              <option value="newest">{t.shop.sortNewest}</option>
              <option value="price-asc">{t.shop.sortPriceAsc}</option>
              <option value="price-desc">{t.shop.sortPriceDesc}</option>
              <option value="rating">{t.shop.sortRating}</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[var(--muted)]">
              {t.shop.activeFilters}:
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/12 px-3 py-1 text-xs font-bold text-[var(--fg)] transition hover:bg-[var(--accent)]/20"
              >
                <span>{chip.label}</span>
                <X className="size-3 text-[var(--accent)]" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-bold text-[var(--accent)] hover:underline ms-2"
            >
              {t.shop.clearAll}
            </button>
          </div>
        )}

        {mobileFilterOpen && (
          <div className="surface-card mb-8 rounded-3xl p-6 lg:hidden">
            {FilterPanel}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="surface-card sticky top-28 rounded-3xl p-6">
              {FilterPanel}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="surface-card h-[380px] animate-pulse rounded-[1.75rem]"
                  />
                ))}
              </div>
            ) : result.items.length === 0 ? (
              <div className="surface-card flex flex-col items-center justify-center rounded-3xl px-6 py-20 text-center">
                <Radio className="size-12 text-[var(--accent)] opacity-75" />
                <h3 className="mt-4 text-lg font-extrabold text-[var(--fg)]">
                  {t.shop.emptyTitle}
                </h3>
                <p className="mt-2 max-w-md text-xs leading-6 text-[var(--muted)]">
                  {t.shop.emptySub}
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-6 rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-fg)]"
                >
                  {t.shop.resetFilters}
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {result.items.map((p, idx) => (
                    <Reveal key={p.id} delay={(idx % 3) * 0.05}>
                      <ProductCard product={p} />
                    </Reveal>
                  ))}
                </div>

                {/* Pagination */}
                {result.totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={result.page <= 1}
                      onClick={() =>
                        updateParams(
                          { page: result.page - 1 <= 1 ? null : String(result.page - 1) },
                          false
                        )
                      }
                      className="glass inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold text-[var(--fg)] disabled:opacity-40"
                    >
                      {dir === "rtl" ? (
                        <ChevronRight className="size-4" />
                      ) : (
                        <ChevronLeft className="size-4" />
                      )}
                      <span>{t.shop.prevPage}</span>
                    </button>

                    {Array.from({ length: result.totalPages }).map((_, idx) => {
                      const pNum = idx + 1;
                      const active = pNum === result.page;
                      return (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() =>
                            updateParams({ page: pNum === 1 ? null : String(pNum) }, false)
                          }
                          className={`font-mono grid size-9 place-items-center rounded-full text-xs font-black transition ${
                            active
                              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "glass text-[var(--fg)] hover:border-[var(--accent)]"
                          }`}
                        >
                          {fmt(pNum)}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={result.page >= result.totalPages}
                      onClick={() =>
                        updateParams({ page: String(result.page + 1) }, false)
                      }
                      className="glass inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold text-[var(--fg)] disabled:opacity-40"
                    >
                      <span>{t.shop.nextPage}</span>
                      {dir === "rtl" ? (
                        <ChevronLeft className="size-4" />
                      ) : (
                        <ChevronRight className="size-4" />
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
