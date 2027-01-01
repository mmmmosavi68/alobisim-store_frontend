"use client";

import { useHomeContent } from "@/hooks/useHomeContent";
import SplitWords from "@/components/ui/SplitWords";
import MagneticButton from "@/components/ui/MagneticButton";
import Reveal from "@/components/ui/Reveal";

export default function FinalCTA() {
  const home = useHomeContent();

  return (
    <section className="relative overflow-hidden px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="glass relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center sm:px-12 md:py-24">
          {/* Rotating Conic Aurora */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 size-[115%] -translate-x-1/2 -translate-y-1/2 opacity-20"
            style={{
              background:
                "conic-gradient(from 0deg, #f59e0b, #fb923c, #10b981, #38bdf8, #f59e0b)",
              animation: "aurora 22s linear infinite",
              WebkitMaskImage:
                "radial-gradient(closest-side, #000 10%, transparent 72%)",
              maskImage:
                "radial-gradient(closest-side, #000 10%, transparent 72%)",
            }}
          />

          <div className="relative z-10 mx-auto max-w-3xl">
            <h2 className="display text-[clamp(2rem,5vw,4rem)] font-black text-[var(--fg)]">
              <SplitWords text={home.ctaTitle} whenInView />
            </h2>
            <Reveal delay={0.18}>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-[var(--muted)] sm:text-base">
                {home.ctaSub}
              </p>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <MagneticButton href="/contact" size="lg">
                  {home.ctaBtn1}
                </MagneticButton>
                <MagneticButton href="/shop" size="lg" variant="ghost" arrow={false}>
                  {home.ctaBtn2}
                </MagneticButton>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
