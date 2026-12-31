"use client";

import { useEffect, useState } from "react";
import Link, { useNavigate } from "@/lib/router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Radio, Search, X } from "lucide-react";
import type { ProductRow } from "@/types/store";
import { useStore } from "@/context/StoreContext";
import { useLang } from "@/i18n/LanguageContext";
import { catalogService } from "@/services/catalogService";
import { CATEGORIES } from "@/data/catalog";
import { EASE } from "@/lib/motion";

export default function SearchModal() {
  const { searchOpen, setSearchOpen } = useStore();
  const { t, pick, fmtPrice } = useLang();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const items = await catalogService.searchProducts(query.trim(), 6);
        if (!cancelled) setResults(items);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, searchOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          key="search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-[125] flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-md"
        >
          <motion.div
            key="search-panel"
            initial={{ opacity: 0, y: -24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-2xl overflow-hidden rounded-[2rem]"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4"
            >
              <Search className="size-5 text-[var(--accent)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.nav.search}
                className="w-full bg-transparent text-sm font-medium text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-xs font-bold text-[var(--muted)] hover:text-[var(--fg)]"
                >
                  {t.shop.clearAll}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={t.nav.close}
                className="grid size-8 place-items-center rounded-full border border-[var(--border)] text-[var(--muted)] hover:text-[var(--fg)]"
              >
                <X className="size-4" />
              </button>
            </form>

            {/* Quick Category Pills */}
            {!query.trim() && (
              <div className="border-b border-[var(--border)] bg-[var(--surface-2)]/60 px-5 py-3">
                <div className="mb-2 text-[11px] font-bold text-[var(--muted)]">
                  {t.shop.quickCategories}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.slice(0, 6).map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-bold text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {pick(c.nameFa, c.nameEn, c.nameAr)}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-[55vh] overflow-y-auto p-4">
              {loading ? (
                <div className="py-10 text-center text-xs text-[var(--muted)]">
                  {t.shop.loading}
                </div>
              ) : results.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--muted)]">
                  {t.shop.emptyTitle}
                </div>
              ) : (
                <div className="space-y-2">
                  {results.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 rounded-2xl border border-transparent p-2.5 transition hover:border-[var(--border)] hover:bg-[var(--surface-2)]"
                    >
                      <img
                        src={p.imagePrimary}
                        alt={pick(p.nameFa, p.nameEn, p.nameAr)}
                        className="size-14 rounded-xl bg-[#0d141b] object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="truncate text-sm font-bold text-[var(--fg)]">
                          {pick(p.nameFa, p.nameEn, p.nameAr)}
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--muted)]">
                          <span className="font-mono text-[var(--accent)]">
                            {p.brandName}
                          </span>
                          <span>·</span>
                          <span className="font-mono inline-flex items-center gap-1">
                            <Radio className="size-3" />
                            {p.freqBand}
                          </span>
                        </div>
                      </div>
                      <div className="text-end shrink-0">
                        <div className="text-xs font-black text-[var(--fg)]">
                          {fmtPrice(p.price)}
                        </div>
                        <ArrowRight className="ms-auto mt-1 size-3.5 text-[var(--muted)] rtl:rotate-180" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-2)]/70 px-5 py-3">
              <span className="font-mono text-[10px] text-[var(--muted)]">
                Ctrl + K / Esc
              </span>
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--accent)] hover:underline"
              >
                <span>{t.shop.viewAllResults}</span>
                <ArrowRight className="size-3.5 rtl:rotate-180" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
