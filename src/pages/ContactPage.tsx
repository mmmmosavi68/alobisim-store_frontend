"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Mail, MapPin, Phone, Radio } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { ApiError } from "@/lib/apiClient";
import { checkoutService, IS_ORDERS_API_ENABLED } from "@/services/checkoutService";
import SplitWords from "@/components/ui/SplitWords";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/ui/MagneticButton";
import Blobs from "@/components/ui/Blobs";
import { useStore } from "@/context/StoreContext";

export default function ContactPage() {
  const { t, lang } = useLang();
  const { contactInfo, siteSettings } = useStore();
  let pageContent: any = {};
  try { pageContent = JSON.parse(siteSettings["SiteContent:ContactPage"] || "{}"); } catch { /* keep translation defaults */ }
  const contact = { ...t.contact, ...(pageContent?.[lang] ?? {}) };
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await checkoutService.submitContactInquiry({
        name,
        phone,
        email,
        subject,
        message,
      });
      setSent(true);
      setName("");
      setPhone("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "INQUIRY_API_UNAVAILABLE") {
        setError(contact.apiUnavailableNote);
      } else {
        setError(err instanceof Error ? err.message : contact.apiUnavailableNote);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden border-b border-[var(--border)] px-6 pb-14 pt-32 md:pt-40">
        <Blobs variant="c" className="opacity-55" />
        <div className="relative mx-auto max-w-7xl">
          <span className="glass font-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--accent)]">
            <Radio className="size-3.5" />
            {contact.eyebrow}
          </span>
          <h1 className="display mt-4 max-w-4xl text-[clamp(2.1rem,4.8vw,3.8rem)] font-black text-[var(--fg)]">
            <SplitWords text={contact.title} />
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-[var(--muted)] sm:text-base">
            {contact.sub}
          </p>
        </div>
      </section>

      <section className="mx-auto mt-12 grid max-w-7xl gap-8 px-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <GlassCard tilt={0} className="p-6 sm:p-8">
            {!IS_ORDERS_API_ENABLED && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-3 text-xs leading-6 text-[var(--muted)]">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                <span>{contact.apiUnavailableNote}</span>
              </div>
            )}

            <h2 className="text-xl font-black text-[var(--fg)]">
              {contact.formTitle}
            </h2>

            {sent ? (
              <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <div className="flex items-center gap-3 text-[var(--accent-2)]">
                  <CheckCircle2 className="size-6" />
                  <h3 className="text-base font-extrabold">{contact.sentTitle}</h3>
                </div>
                <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                  {contact.sentSub}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={contact.name}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={contact.phone}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={contact.email}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={contact.subject}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={contact.message}
                  className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
                {error && <p className="text-xs font-bold text-rose-400">{error}</p>}
                <MagneticButton type="submit" disabled={sending} size="lg">
                  {sending ? contact.sending : contact.send}
                </MagneticButton>
              </form>
            )}
          </GlassCard>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <GlassCard tilt={3} className="p-6 sm:p-8">
            <h2 className="text-lg font-black text-[var(--fg)]">
              {contact.directChannels}
            </h2>
            <div className="mt-6 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-[var(--accent)]" />
                <span className="text-[var(--muted)]">{contactInfo?.address || t.brand.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="size-5 shrink-0 text-[var(--accent-2)]" />
                <span dir="ltr" className="font-mono font-bold text-[var(--fg)]">
                  {contactInfo?.phone || t.brand.phone} · {contactInfo?.supportPhone || contactInfo?.whatsAppNumber || t.brand.mobile}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="size-5 shrink-0 text-[var(--accent)]" />
                <span dir="ltr" className="font-mono font-bold text-[var(--fg)]">
                  {contactInfo?.email || t.brand.email}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="size-5 shrink-0 text-[var(--accent-2)]" />
                <span className="text-[var(--muted)]">{contactInfo?.workingHours || t.brand.hours}</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>
    </div>
  );
}
