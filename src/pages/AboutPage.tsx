"use client";

import { MapPin, Radio, ShieldCheck, Wrench } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import SplitWords from "@/components/ui/SplitWords";
import Reveal from "@/components/ui/Reveal";
import GlassCard from "@/components/ui/GlassCard";
import LogoMark from "@/components/ui/LogoMark";
import MagneticButton from "@/components/ui/MagneticButton";
import Blobs from "@/components/ui/Blobs";
import { useStore } from "@/context/StoreContext";

export default function AboutPage() {
  const { t, lang } = useLang();
  const { siteSettings } = useStore();
  let aboutContent: any = {};
  try { aboutContent = JSON.parse(siteSettings["SiteContent:AboutPage"] || "{}"); } catch { /* keep translation defaults */ }
  const about = { ...t.about, ...(aboutContent?.[lang] ?? {}) };
  const icons = [Radio, ShieldCheck, Wrench];

  return (
    <div className="pb-24">
      {/* UNIQUE ABOUT HERO: Tehran Lalehzar Coordinates + Rotating Coverage Orbit */}
      <section className="relative overflow-hidden border-b border-[var(--border)] px-6 pb-20 pt-32 md:pt-40">
        <Blobs variant="a" className="opacity-60" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="glass font-mono inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[var(--accent)]">
              <MapPin className="size-3.5" />
              {about.coords}
            </span>

            <h1 className="display mt-5 text-[clamp(2.2rem,5vw,4.1rem)] font-black text-[var(--fg)]">
              <SplitWords text={about.title} />
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-[var(--muted)] sm:text-base">
              {about.sub}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <MagneticButton href="/shop" size="md">
                {t.hero.cta1}
              </MagneticButton>
              <MagneticButton href="/contact" size="md" variant="ghost" arrow={false}>
                {t.nav.contact}
              </MagneticButton>
            </div>
          </div>

          {/* Rotating RF Coverage Orbit */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative grid size-72 place-items-center sm:size-80">
              <div className="anim-spin absolute inset-0 rounded-full border border-dashed border-[var(--accent)]/40" />
              <div className="anim-spin-rev absolute inset-7 rounded-full border border-[var(--accent-2)]/35">
                <i className="absolute -top-1.5 left-1/2 size-3 rounded-full bg-[var(--accent)] shadow-[0_0_14px_var(--accent)]" />
              </div>
              <div className="anim-spin absolute inset-16 rounded-full border border-[var(--accent)]/25">
                <i className="absolute -bottom-1.5 left-1/2 size-2.5 rounded-full bg-[var(--accent-2)]" />
              </div>
              <LogoMark size={92} glow />
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="mx-auto mt-16 max-w-7xl px-6">
        <h2 className="text-2xl font-black text-[var(--fg)]">
          {about.pillarsTitle}
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {(about.pillars ?? t.about.pillars).map((p: { title: string; text: string }, idx: number) => {
            const Icon = icons[idx];
            return (
              <Reveal key={p.title} delay={idx * 0.1}>
                <GlassCard tilt={4} className="h-full p-7">
                  <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] text-[var(--accent-fg)]">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold text-[var(--fg)]">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                    {p.text}
                  </p>
                </GlassCard>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
