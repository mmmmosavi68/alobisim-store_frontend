"use client";

import { useState } from "react";
import Link from "@/lib/router";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Radio, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLang } from "@/i18n/LanguageContext";
import { EASE } from "@/lib/motion";

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, setCartOpen } = useStore();
  const { t, pick, fmt, fmtPrice } = useLang();
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [added, setAdded] = useState(false);

  const product = quickViewProduct;
  const variants = product?.variantsJson || [];
  const activeVariant =
    variants.find((v) => v.id === selectedVariant) || variants[0];

  const handleClose = () => {
    setSelectedVariant("");
    setAdded(false);
    setQuickViewProduct(null);
  };

  const handleAdd = () => {
    if (!product) return;
    addToCart(product, activeVariant?.id, 1);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      handleClose();
      setCartOpen(true);
    }, 550);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="qv-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            key="qv-panel"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.4, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] md:grid-cols-2"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label={t.nav.close}
              className="glass absolute end-4 top-4 z-10 grid size-10 place-items-center rounded-full text-[var(--fg)] hover:border-[var(--accent)]"
            >
              <X className="size-4" />
            </button>

            <div
              className="relative flex items-center justify-center p-6"
              style={{ background: "var(--card-img-bg)" }}
            >
              <img
                src={product.imagePrimary}
                alt={pick(product.nameFa, product.nameEn, product.nameAr)}
                className="max-h-72 w-full rounded-2xl object-cover"
              />
              <span className="font-mono absolute bottom-4 start-4 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs text-amber-300 backdrop-blur-md">
                {product.freqBand}
              </span>
            </div>

            <div className="flex flex-col p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
                <Radio className="size-3.5" />
                {product.brandName} · {product.sku}
              </div>

              <h3 className="mt-2 text-xl font-black text-[var(--fg)]">
                {pick(product.nameFa, product.nameEn, product.nameAr)}
              </h3>

              <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                {pick(product.shortFa, product.shortEn, product.shortAr)}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs">
                <div>
                  <span className="text-[var(--muted)]">{t.product.power}: </span>
                  <strong className="font-mono">{product.powerOutput}</strong>
                </div>
                <div>
                  <span className="text-[var(--muted)]">{t.product.range}: </span>
                  <strong className="font-mono">{product.rangeKm}</strong>
                </div>
                <div>
                  <span className="text-[var(--muted)]">{t.product.channels}: </span>
                  <strong className="font-mono">{fmt(product.channels)}</strong>
                </div>
                <div>
                  <span className="text-[var(--muted)]">{t.product.ip}: </span>
                  <strong className="font-mono">{product.ipRating}</strong>
                </div>
              </div>

              {variants.length > 0 && (
                <div className="mt-4">
                  <div className="text-xs font-bold text-[var(--muted)]">
                    {t.product.variantSelect}
                  </div>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {variants.map((v) => {
                      const active = activeVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariant(v.id)}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-start text-xs font-semibold transition ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--fg)]"
                              : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <span>{pick(v.labelFa, v.labelEn, v.labelAr)}</span>
                          <span className="font-mono text-[11px]">
                            {v.priceDelta > 0 ? `+${fmt(v.priceDelta)}` : "✓"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-auto pt-5">
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="text-xl font-black text-[var(--fg)]">
                    {fmtPrice(product.price + (activeVariant?.priceDelta || 0))}
                  </span>
                  {product.licenseFree && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-2)]">
                      <ShieldCheck className="size-3.5" />
                      {t.product.licenseFree}
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] px-5 py-3 text-sm font-bold text-[var(--accent-fg)] transition hover:opacity-95"
                  >
                    {added ? (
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
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={handleClose}
                    className="glass flex items-center justify-center rounded-full px-4 py-3 text-xs font-bold text-[var(--fg)] hover:border-[var(--accent)]"
                  >
                    {t.product.viewDetails}
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
