"use client";

import Link from "@/lib/router";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLang } from "@/i18n/LanguageContext";
import { EASE_IO } from "@/lib/motion";

const FREE_SHIPPING_THRESHOLD = 5_000_000;

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateQty,
    removeFromCart,
  } = useStore();
  const { t, dir, pick, fmt, fmtPrice } = useLang();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const slideOffset = dir === "rtl" ? "-100%" : "100%";

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            key="cart-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[115] bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            key="cart-drawer"
            initial={{ x: slideOffset }}
            animate={{ x: 0 }}
            exit={{ x: slideOffset }}
            transition={{ duration: 0.45, ease: EASE_IO }}
            aria-label={t.cart.title}
            className="surface-card fixed inset-y-0 end-0 z-[120] flex w-full max-w-md flex-col border-s border-[var(--border)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-2xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <ShoppingBag className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[var(--fg)]">
                    {t.cart.title}
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    {fmt(cartCount)} {pick("قلم کالا", "items", "عنصر")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={t.nav.close}
                className="glass grid size-10 place-items-center rounded-full text-[var(--fg)] hover:border-[var(--accent)]"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Free shipping progress */}
            <div className="border-b border-[var(--border)] bg-[var(--surface-2)] px-6 py-3">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--muted)]">
                {remaining === 0 ? (
                  <span className="font-bold text-[var(--accent-2)]">
                    ✓ {t.cart.freeShippingNote}
                  </span>
                ) : (
                  <span>
                    {t.cart.shippingProgress}{" "}
                    <strong className="text-[var(--fg)]">{fmtPrice(remaining)}</strong>
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="grid size-20 place-items-center rounded-3xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]">
                    <ShoppingBag className="size-8" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[var(--fg)]">
                    {t.cart.empty}
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-6 text-[var(--muted)]">
                    {t.cart.emptySub}
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-fg)]"
                  >
                    {t.cart.browseShop}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5"
                    >
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="size-20 shrink-0 overflow-hidden rounded-xl bg-[#0d141b]"
                      >
                        <img
                          src={item.image}
                          alt={pick(item.nameFa, item.nameEn, item.nameAr)}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="text-xs font-extrabold leading-5 text-[var(--fg)] hover:text-[var(--accent)]"
                            >
                              {pick(item.nameFa, item.nameEn, item.nameAr)}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.variantId)}
                              aria-label={t.cart.remove}
                              className="text-[var(--muted)] transition hover:text-rose-400"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--muted)]">
                            {pick(
                              item.variantLabelFa,
                              item.variantLabelEn,
                              item.variantLabelAr
                            )}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.productId, item.variantId, item.quantity - 1)
                              }
                              className="grid size-6 place-items-center rounded-full text-[var(--fg)] hover:bg-[var(--surface-2)]"
                            >
                              <Minus className="size-3" />
                            </button>
                            <span className="font-mono min-w-7 text-center text-xs font-bold">
                              {fmt(item.quantity)}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= (item.maxStock || 99)}
                              onClick={() =>
                                updateQty(item.productId, item.variantId, item.quantity + 1)
                              }
                              className="grid size-6 place-items-center rounded-full text-[var(--fg)] hover:bg-[var(--surface-2)] disabled:opacity-40"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>

                          <span className="text-xs font-black text-[var(--fg)]">
                            {fmtPrice(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[var(--border)] bg-[var(--surface)] p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    {t.cart.subtotal}
                  </span>
                  <span className="text-lg font-black text-[var(--fg)]">
                    {fmtPrice(cartSubtotal)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--muted)]">
                  {t.cart.demoNotice}
                </p>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="mt-4 flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] py-3.5 text-sm font-extrabold text-[var(--accent-fg)] shadow-lg transition hover:opacity-95"
                >
                  {t.cart.checkoutBtn}
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
