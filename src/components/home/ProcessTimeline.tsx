"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";
import { useIsMobile, usePrefersReducedMotion } from "@/hooks/useMedia";
import SectionHeading from "@/components/ui/SectionHeading";
import GlassCard from "@/components/ui/GlassCard";
import Reveal from "@/components/ui/Reveal";

export default function ProcessTimeline() {
  const { dir, lang } = useLang();
  const home = useHomeContent();
  const mobile = useIsMobile();
  const reduced = usePrefersReducedMotion();
  const pinned = !mobile && !reduced;

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    if (!pinned) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;
    if (!section || !track || !fill) return;

    const n = home.processSteps.length;
    const sign = dir === "rtl" ? 1 : -1;
    let last = 0;

    const ctx = gsap.context(() => {
      const dist = () => Math.max(0, track.scrollWidth - section.clientWidth + 96);
      gsap.fromTo(
        track,
        { x: 0 },
        {
          x: () => sign * dist(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${dist() + window.innerHeight * 0.3}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              fill.style.transform = `scaleX(${self.progress})`;
              const idx = Math.round(self.progress * (n - 1));
              if (idx !== last) {
                last = idx;
                setActive(idx);
              }
            },
          },
        }
      );
    }, section);

    return () => {
      ctx.revert();
      if (fill) fill.style.transform = "scaleX(0)";
      setActive(0);
    };
  }, [pinned, dir, lang, home.processSteps.length]);

  const origin = dir === "rtl" ? "right center" : "left center";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow={home.processEyebrow}
          title={home.processTitle}
          sub={home.processSub}
        />

        {pinned && (
          <div className="relative mt-10 h-10">
            <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[var(--border)]" />
            <div
              ref={fillRef}
              style={{ transformOrigin: origin, transform: "scaleX(0)" }}
              className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)]"
            />
            <div className="relative flex justify-between">
              {home.processSteps.map((s, i) => (
                <span
                  key={s.num}
                  className={`grid size-8 place-items-center rounded-full font-mono text-xs font-extrabold transition-all duration-300 ${
                    i <= active
                      ? "bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_0_20px_rgba(245,158,11,0.6)]"
                      : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted)]"
                  }`}
                >
                  {s.num}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {pinned ? (
        <div className="mt-12 px-6">
          <div
            ref={trackRef}
            className="mx-auto flex w-max max-w-none gap-6 ps-[max(0px,calc((100vw-80rem)/2))]"
          >
            {home.processSteps.map((s, i) => (
              <GlassCard
                key={s.num}
                tilt={4}
                className={`flex w-[360px] shrink-0 flex-col justify-between p-7 transition-opacity duration-500 ${
                  i === active ? "border-[var(--accent)]/60 opacity-100" : "opacity-80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-gradient font-mono text-4xl font-black">
                      {s.num}
                    </span>
                    <span className="font-mono rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] font-bold text-[var(--accent)]">
                      {s.tag}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-[var(--fg)]">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                    {s.text}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-7xl text-xs font-medium text-[var(--muted)]">
            {home.processHint}
          </p>
        </div>
      ) : (
        <div className="mx-auto mt-10 grid max-w-7xl gap-5 px-6 sm:grid-cols-2">
          {home.processSteps.map((s, i) => (
            <Reveal key={s.num} delay={i * 0.08}>
              <GlassCard className="p-6" tilt={0}>
                <div className="flex items-center justify-between">
                  <span className="text-gradient font-mono text-3xl font-black">
                    {s.num}
                  </span>
                  <span className="font-mono rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] font-bold text-[var(--accent)]">
                    {s.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[var(--fg)]">
                  {s.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                  {s.text}
                </p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
