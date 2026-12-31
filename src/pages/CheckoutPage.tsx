"use client";

import { useEffect, useState } from "react";
import Link from "@/lib/router";
import { AlertTriangle, CheckCircle2, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/i18n/LanguageContext";
import { ApiError } from "@/lib/apiClient";
import { checkoutService, IS_ORDERS_API_ENABLED } from "@/services/checkoutService";
import SplitWords from "@/components/ui/SplitWords";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/ui/MagneticButton";

const FREE_SHIPPING_THRESHOLD = 5_000_000;

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart } = useStore();
  const { user } = useAuth();
  const { t, pick, fmt, fmtPrice } = useLang();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"express" | "courier" | "pickup">(
    "express"
  );
  const [paymentMethod, setPaymentMethod] = useState<"gateway" | "invoice">("gateway");
  const [couponCode, setCouponCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  useEffect(() => {
    if (user) {
      const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
      if (fullName && !customerName) setCustomerName(fullName);
      if (user.phoneNumber && !phone) setPhone(user.phoneNumber);
    }
  }, [user, customerName, phone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setError("");
    setBackendUnavailable(false);
    setSubmitting(true);

    try {
      const items = cart.map((c) => ({
        productId: c.productId,
        slug: c.slug,
        name: pick(c.nameFa, c.nameEn, c.nameAr),
        variantId: c.variantId,
        variantLabel: pick(c.variantLabelFa, c.variantLabelEn, c.variantLabelAr),
        unitPrice: c.unitPrice,
        quantity: c.quantity,
        image: c.image,
      }));

      const res = await checkoutService.submitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        city: city.trim(),
        address: address.trim(),
        shippingMethod,
        paymentMethod,
        couponCode: couponCode.trim() || undefined,
        notes: notes.trim() || undefined,
        items,
      });

      if (res.paymentRedirectUrl) {
        window.location.href = res.paymentRedirectUrl;
        return;
      }

      setOrderCode(res.orderCode);
      clearCart();
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.isBackendUnconfigured || err.errorCode === "ORDERS_API_UNAVAILABLE")
      ) {
        setBackendUnavailable(true);
      } else {
        setError(err instanceof Error ? err.message : "Order submission failed");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const qualifiesFreeShipping = cartSubtotal >= FREE_SHIPPING_THRESHOLD;

  return (
    <div className="pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-7xl px-6">
        <span className="glass font-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--accent)]">
          <ShieldCheck className="size-3.5" />
          {t.checkout.eyebrow}
        </span>

        <h1 className="display mt-4 text-[clamp(2rem,4.5vw,3.5rem)] font-black text-[var(--fg)]">
          <SplitWords text={t.checkout.title} />
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
          {t.checkout.sub}
        </p>

        {!IS_ORDERS_API_ENABLED && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-4 text-xs leading-6 text-[var(--fg)]">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[var(--accent)]" />
            <div>
              <div className="font-extrabold">{t.checkout.backendUnavailableTitle}</div>
              <p className="mt-1 text-[var(--muted)]">{t.checkout.backendUnavailableDesc}</p>
            </div>
          </div>
        )}

        {orderCode ? (
          <GlassCard tilt={0} className="mt-10 max-w-2xl p-8 sm:p-10">
            <div className="flex items-center gap-3 text-[var(--accent-2)]">
              <CheckCircle2 className="size-8" />
              <h2 className="text-xl font-black text-[var(--fg)]">{orderCode}</h2>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <MagneticButton href="/account" size="md">
                {t.checkout.viewAccount}
              </MagneticButton>
              <MagneticButton href="/" size="md" variant="ghost">
                {t.checkout.backHome}
              </MagneticButton>
            </div>
          </GlassCard>
        ) : cart.length === 0 ? (
          <GlassCard tilt={0} className="mt-10 p-10 text-center">
            <p className="text-sm text-[var(--muted)]">{t.cart.empty}</p>
            <div className="mt-6">
              <MagneticButton href="/shop" size="md">
                {t.cart.browseShop}
              </MagneticButton>
            </div>
          </GlassCard>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Checkout Form */}
            <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
              <GlassCard tilt={0} className="p-6 sm:p-8">
                <h2 className="text-lg font-black text-[var(--fg)]">
                  {t.checkout.customerInfo}
                </h2>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.checkout.name}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.checkout.phone}
                    className="font-mono w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.checkout.email}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t.checkout.city}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.checkout.address}
                  className="mt-4 w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                />

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.checkout.notes}
                  className="mt-4 w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                />
              </GlassCard>

              {/* Shipping & Payment Selection */}
              <div className="grid gap-6 sm:grid-cols-2">
                <GlassCard tilt={0} className="p-6">
                  <div className="flex items-center gap-2 text-sm font-black text-[var(--fg)]">
                    <Truck className="size-4 text-[var(--accent)]" />
                    <span>{t.checkout.shippingTitle}</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {[
                      { id: "express" as const, label: t.checkout.shippingExpress },
                      { id: "courier" as const, label: t.checkout.shippingCourier },
                      { id: "pickup" as const, label: t.checkout.shippingPickup },
                    ].map((m) => (
                      <label
                        key={m.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                          shippingMethod === m.id
                            ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--fg)]"
                            : "border-[var(--border)] text-[var(--muted)]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="shippingMethod"
                          checked={shippingMethod === m.id}
                          onChange={() => setShippingMethod(m.id)}
                          className="accent-[var(--accent)]"
                        />
                        <span>{m.label}</span>
                      </label>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard tilt={0} className="p-6">
                  <div className="flex items-center gap-2 text-sm font-black text-[var(--fg)]">
                    <CreditCard className="size-4 text-[var(--accent-2)]" />
                    <span>{t.checkout.paymentTitle}</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {[
                      { id: "gateway" as const, label: t.checkout.paymentGateway },
                      { id: "invoice" as const, label: t.checkout.paymentInvoice },
                    ].map((pm) => (
                      <label
                        key={pm.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                          paymentMethod === pm.id
                            ? "border-[var(--accent-2)] bg-[var(--accent-2)]/10 text-[var(--fg)]"
                            : "border-[var(--border)] text-[var(--muted)]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === pm.id}
                          onChange={() => setPaymentMethod(pm.id)}
                          className="accent-[var(--accent-2)]"
                        />
                        <span>{pm.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="mt-4">
                    <label className="mb-1 block text-[11px] font-bold text-[var(--muted)]">
                      {t.checkout.couponLabel}
                    </label>
                    <input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder={t.checkout.couponPlaceholder}
                      className="font-mono w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </GlassCard>
              </div>

              {error && <p className="text-xs font-bold text-rose-400">{error}</p>}

              {backendUnavailable && (
                <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-6 text-[var(--fg)]">
                  <div className="font-extrabold">{t.checkout.backendUnavailableTitle}</div>
                  <p className="mt-1 text-[var(--muted)]">{t.checkout.backendUnavailableDesc}</p>
                  <Link
                    href="/contact"
                    className="mt-3 inline-flex font-extrabold text-[var(--accent)] underline"
                  >
                    {t.checkout.contactForOrder} →
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <MagneticButton type="submit" disabled={submitting} size="lg">
                  {submitting ? t.checkout.submitting : t.checkout.submit}
                </MagneticButton>
                <Link
                  href="/contact"
                  className="text-xs font-bold text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  {t.checkout.contactForOrder}
                </Link>
              </div>
            </form>

            {/* Summary */}
            <div className="lg:col-span-5">
              <GlassCard tilt={0} className="sticky top-28 p-6 sm:p-8">
                <h2 className="text-lg font-black text-[var(--fg)]">
                  {t.checkout.orderSummary}
                </h2>
                <div className="mt-5 divide-y divide-[var(--border)]">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center gap-3 py-3.5"
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="size-14 rounded-xl bg-[#0d141b] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-[var(--fg)]">
                          {pick(item.nameFa, item.nameEn, item.nameAr)}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">
                          {pick(
                            item.variantLabelFa,
                            item.variantLabelEn,
                            item.variantLabelAr
                          )}{" "}
                          · ×{fmt(item.quantity)}
                        </div>
                      </div>
                      <div className="text-xs font-black text-[var(--fg)]">
                        {fmtPrice(item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4 text-xs">
                  <div className="flex items-center justify-between text-[var(--muted)]">
                    <span>{t.checkout.shippingCost}</span>
                    <span className="font-bold text-[var(--fg)]">
                      {qualifiesFreeShipping || shippingMethod === "pickup"
                        ? t.checkout.freeLabel
                        : t.checkout.calculatedAtGateway}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-bold text-[var(--muted)]">
                      {t.cart.subtotal}
                    </span>
                    <span className="text-xl font-black text-[var(--accent)]">
                      {fmtPrice(cartSubtotal)}
                    </span>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
