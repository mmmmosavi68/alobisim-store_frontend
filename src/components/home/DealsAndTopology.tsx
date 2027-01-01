"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Flame, Waves } from "lucide-react";
import type { ProductRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/ui/ProductCard";
import Reveal from "@/components/ui/Reveal";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/ui/MagneticButton";
import InteractiveProduct from "@/components/product-visualization/InteractiveProduct";

type NodeKey =
  | "repeater"
  | "dispatch"
  | "vehicle"
  | "marine"
  | "alpine"
  | "warehouse";

const NODES: Record<NodeKey, { x: number; y: number; r: number; c: string }> = {
  repeater: { x: 260, y: 72, r: 30, c: "#F59E0B" },
  dispatch: { x: 260, y: 196, r: 34, c: "#10B981" },
  vehicle: { x: 96, y: 148, r: 24, c: "#FB923C" },
  marine: { x: 424, y: 148, r: 24, c: "#38BDF8" },
  alpine: { x: 112, y: 312, r: 25, c: "#10B981" },
  warehouse: { x: 408, y: 312, r: 25, c: "#F59E0B" },
};

const LINKS: [NodeKey, NodeKey][] = [
  ["repeater", "dispatch"],
  ["repeater", "vehicle"],
  ["repeater", "marine"],
  ["dispatch", "alpine"],
  ["dispatch", "warehouse"],
  ["vehicle", "alpine"],
];

function SignalTopology() {
  const home = useHomeContent();
  const reduced = usePrefersReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { amount: 0.2 });

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (inView && !reduced) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [inView, reduced]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 520 380"
      className="h-full w-full"
      role="img"
      aria-label={home.topologyTitle}
    >
      <defs>
        <pattern id="rf-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="rgba(148,175,194,0.22)" />
        </pattern>
        <radialGradient id="rf-core">
          <stop offset="0" stopColor="#F59E0B" stopOpacity="0.38" />
          <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="520" height="380" fill="url(#rf-dots)" />
      <circle cx="260" cy="72" r="120" fill="url(#rf-core)" />

      {LINKS.map(([a, b], i) => {
        const A = NODES[a];
        const B = NODES[b];
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const d = `M0 0 L${dx} ${dy}`;
        const dr = `M0 0 L${-dx} ${-dy}`;

        return (
          <g key={i}>
            <line
              x1={A.x}
              y1={A.y}
              x2={B.x}
              y2={B.y}
              stroke="rgba(245,158,11,0.34)"
              strokeWidth="1.6"
              strokeDasharray="6 6"
              style={{ animation: "dash-flow 9s linear infinite" }}
            />
            {[0, 1].map((k) => (
              <circle
                key={k}
                cx={k === 0 ? A.x : B.x}
                cy={k === 0 ? A.y : B.y}
                r="3.5"
                fill="#F1F5F7"
                stroke="#F59E0B"
                strokeOpacity="0.4"
                strokeWidth="5"
              >
                <animateMotion
                  dur={`${2.5 + (i % 3) * 0.6}s`}
                  begin={`${k * 1.2 + i * 0.35}s`}
                  repeatCount="indefinite"
                  path={k === 0 ? d : dr}
                />
              </circle>
            ))}
          </g>
        );
      })}

      {(Object.keys(NODES) as NodeKey[]).map((key, i) => {
        const n = NODES[key];
        return (
          <g key={key}>
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={n.c}
              opacity="0.25"
              className="anim-ping"
              style={{ animationDelay: `${i * 0.4}s` }}
            />
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill="#0E151B"
              stroke={n.c}
              strokeWidth="2"
            />
            <circle cx={n.x} cy={n.y} r={n.r * 0.36} fill={n.c} />
            <text
              x={n.x}
              y={n.y + n.r + 18}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill="currentColor"
              className="text-[var(--muted)]"
            >
              {home.topologyNodes[key]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function DealsAndTopology({
  products,
}: {
  products: ProductRow[];
}) {
  const { t, pick, fmt, fmtPrice } = useLang();
  const home = useHomeContent();
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 18 * 60 + 42);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 5 * 3600));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const pad = (v: number) => fmt(v).padStart(2, "0");

  const deals = products.filter((p) => (p.discountPercent || 0) >= 10).slice(0, 2);
  const marineSpotlight =
    products.find((p) => p.slug === "icom-ic-m37-marine") ||
    products.find((p) => p.categorySlug === "marine") ||
    products[0];

  return (
    <section className="relative px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-24">
        {/* Flash Deals Vault */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow={home.dealsEyebrow}
              title={home.dealsTitle}
              sub={home.dealsSub}
            />

            <Reveal delay={0.1}>
              <div className="glass inline-flex items-center gap-4 rounded-2xl px-5 py-3">
                <Flame className="size-5 text-[var(--accent)]" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    {home.dealsEndsIn}
                  </div>
                  <div
                    dir="ltr"
                    className="font-mono text-lg font-black tracking-widest text-[var(--fg)]"
                  >
                    {pad(hrs)} : {pad(mins)} : {pad(secs)}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {deals.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.12}>
                <ProductCard product={p} featured />
              </Reveal>
            ))}
          </div>
        </div>

        {/* Promotional 3D Marine & Waterproof Expedition Spotlight */}
        {marineSpotlight && (
          <Reveal delay={0.1}>
            <div className="glass relative overflow-hidden rounded-[2.25rem] p-6 sm:p-8 lg:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1.5 font-mono text-xs font-bold text-sky-400">
                    <Waves className="size-3.5" />
                    {pick(
                      "سری دریایی و ضدآب · شناور IP57",
                      "MARINE & WATERPROOF · FLOATING IP57",
                      "السلسلة البحرية والمقاومة للماء · IP57"
                    )}
                  </span>

                  <h3 className="display mt-4 text-2xl font-black text-[var(--fg)] sm:text-3xl">
                    {pick(
                      marineSpotlight.nameFa,
                      marineSpotlight.nameEn,
                      marineSpotlight.nameAr
                    )}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                    {pick(
                      marineSpotlight.shortFa,
                      marineSpotlight.shortEn,
                      marineSpotlight.shortAr
                    )}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2 font-mono text-xs">
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 font-bold text-[var(--fg)]">
                      {marineSpotlight.freqBand}
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 font-bold text-sky-400">
                      {marineSpotlight.powerOutput} · {marineSpotlight.ipRating}
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 font-bold text-emerald-400">
                      {fmtPrice(marineSpotlight.price)}
                    </span>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <MagneticButton href={`/product/${marineSpotlight.slug}`} size="md">
                      {t.product.viewDetails}
                    </MagneticButton>
                    <MagneticButton
                      href="/category/marine"
                      size="md"
                      variant="ghost"
                      arrow={false}
                    >
                      {pick(
                        "همه بی‌سیم‌های دریایی",
                        "Explore Marine Lineup",
                        "تصفح الأجهزة البحرية"
                      )}
                    </MagneticButton>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <InteractiveProduct
                    productName={pick(
                      marineSpotlight.nameFa,
                      marineSpotlight.nameEn,
                      marineSpotlight.nameAr
                    )}
                    subtitle={`${marineSpotlight.brandName} · ${marineSpotlight.freqBand}`}
                    specBadge={`${marineSpotlight.ipRating} · AQUAQUAKE`}
                    image={marineSpotlight.imagePrimary}
                    accent="sky"
                    effects="beacon-rings"
                    autoRotate
                    floating
                    interactive
                    showControls
                    showTelemetry
                    href={`/product/${marineSpotlight.slug}`}
                    inspectLabel={t.product.viewDetails}
                    heightClass="h-[340px] sm:h-[380px]"
                  />
                </div>
              </div>
            </div>
          </Reveal>
        )}

        {/* RF Coverage Network Topology */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={home.topologyEyebrow}
              title={home.topologyTitle}
              sub={home.topologySub}
            />
          </div>
          <Reveal className="lg:col-span-7" delay={0.12}>
            <GlassCard className="overflow-hidden p-4 sm:p-6" tilt={3}>
              <div className="aspect-[520/380] w-full">
                <SignalTopology />
              </div>
            </GlassCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
