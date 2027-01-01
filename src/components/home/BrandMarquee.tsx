"use client";

import Link from "@/lib/router";
import type { BrandMeta } from "@/data/catalog";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";

const SPECS_TAGS = [
  "DMR TIER II",
  "UHF 400–470 MHz",
  "VHF 136–174 MHz",
  "IP67 SUBMERSIBLE",
  "MIL-STD-810",
  "PMR446 LICENSE-FREE",
  "MARINE CH-16",
  "CTCSS / DCS SCRAMBLER",
];

export default function BrandMarquee({ brands }: { brands: BrandMeta[] }) {
  const { dir } = useLang();
  const home = useHomeContent();
  const revDir = dir === "rtl" ? 1 : -1;

  return (
    <section className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]/65 py-8">
      <div className="mx-auto mb-5 max-w-7xl px-6 text-center">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--muted)]">
          {home.marqueeTop}
        </span>
      </div>

      {/* Row 1: Brands */}
      <div className="marquee-row relative flex overflow-hidden">
        <div
          className="marquee-track flex shrink-0 items-center gap-4 px-2"
          style={{ ["--dir" as string]: revDir }}
        >
          {[...brands, ...brands, ...brands].map((b, idx) => (
            <Link
              key={`${b.slug}-${idx}`}
              href={`/brand/${b.slug}`}
              className="glass group flex items-center gap-3 rounded-full px-6 py-3 transition hover:border-[var(--accent)]"
            >
              <span className="size-2 rounded-full bg-[var(--accent)] transition-transform group-hover:scale-150" />
              <span className="font-latin text-sm font-black tracking-wider text-[var(--fg)] sm:text-base">
                {b.name}
              </span>
              <span className="font-mono text-[10px] text-[var(--muted)]">
                {b.specialty}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Row 2: RF Standards (Opposite Direction) */}
      <div className="marquee-row relative mt-4 flex overflow-hidden">
        <div
          className="marquee-track flex shrink-0 items-center gap-5 px-2"
          style={{
            ["--dir" as string]: -revDir,
            animationDuration: "48s",
          }}
        >
          {[...SPECS_TAGS, ...SPECS_TAGS, ...SPECS_TAGS].map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="font-mono text-xs font-bold tracking-[0.2em] text-[var(--muted)]/80"
            >
              ◆ {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
