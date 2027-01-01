import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  Anchor,
  ArrowUpRight,
  BatteryCharging,
  ChevronLeft,
  ChevronRight,
  Compass,
  Factory,
  Mountain,
  Pause,
  Play,
  Radio,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { useReady } from "@/context/ReadyContext";
import { useStore } from "@/context/StoreContext";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { EASE } from "@/lib/motion";
import Link from "@/lib/router";
import { HERO_SLIDES, type HeroSlide, type Tri } from "@/data/heroSlides";
import SplitWords from "@/components/ui/SplitWords";
import MagneticButton from "@/components/ui/MagneticButton";

const SLIDE_MS = 6500;

const SLIDE_THEME: Record<
  string,
  {
    accentHex: string;
    overlayClass: string;
    layout: "editorial" | "marine" | "convoy" | "industry" | "nature";
  }
> = {
  mountain: {
    accentHex: "#f59e0b",
    overlayClass:
      "bg-gradient-to-t from-[#070b0e] via-[#070b0e]/68 to-[#070b0e]/20 lg:bg-gradient-to-r lg:from-transparent lg:via-[#070b0e]/45 lg:to-[#070b0e]/92 lg:ltr:bg-gradient-to-l",
    layout: "editorial",
  },
  marine: {
    accentHex: "#38bdf8",
    overlayClass:
      "bg-gradient-to-t from-[#050c14] via-[#06131f]/70 to-[#06131f]/25 lg:bg-gradient-to-r lg:from-[#050c14]/30 lg:via-[#050c14]/55 lg:to-[#050c14]/92 lg:ltr:bg-gradient-to-l",
    layout: "marine",
  },
  convoy: {
    accentHex: "#fb923c",
    overlayClass:
      "bg-gradient-to-t from-[#070b0e] via-[#070b0e]/75 to-[#070b0e]/20",
    layout: "convoy",
  },
  industry: {
    accentHex: "#10b981",
    overlayClass:
      "bg-gradient-to-t from-[#060c0b] via-[#07100e]/72 to-[#070b0e]/25 lg:bg-gradient-to-r lg:from-transparent lg:via-[#060c0b]/50 lg:to-[#060c0b]/92 lg:ltr:bg-gradient-to-l",
    layout: "industry",
  },
  nature: {
    accentHex: "#22c55e",
    overlayClass:
      "bg-gradient-to-t from-[#070b0e] via-[#070b0e]/65 to-[#070b0e]/20 lg:bg-gradient-to-r lg:from-[#070b0e]/20 lg:via-[#070b0e]/50 lg:to-[#070b0e]/90 lg:ltr:bg-gradient-to-l",
    layout: "nature",
  },
};

export default function Hero() {
  const { t, lang, dir, pick, fmt, fmtPrice } = useLang();
  const ready = useReady();
  const { products, sliders, siteSettings } = useStore();
  let homeCms: any = {};
  try { homeCms = JSON.parse(siteSettings["SiteContent:Home"] || "{}"); } catch { /* use API slider text */ }
  const localizedHeroSlides = Array.isArray(homeCms?.heroSlides) ? homeCms.heroSlides : [];
  const asTri = (value: any, fallback: string): Tri => typeof value === "string"
    ? { fa: value, en: value, ar: value }
    : { fa: value?.fa ?? fallback, en: value?.en ?? fallback, ar: value?.ar ?? fallback };
  const slides: HeroSlide[] = sliders.length ? sliders.map((item) => {
    const custom = localizedHeroSlides.find((entry: any) => String(entry.id) === String(item.id));
    return {
      id: `cms-${item.id}`,
      image: item.imageUrl,
      focus: custom?.focus || "50%",
      productSlug: item.targetUrl?.startsWith("/product/") ? item.targetUrl.slice("/product/".length) : "",
      tab: asTri(custom?.tab, item.title),
      badge: asTri(custom?.badge, ""),
      title: asTri(custom?.title, item.title),
      text: asTri(custom?.text, item.subtitle ?? ""),
      cta: asTri(custom?.cta, item.buttonText || "مشاهده"),
      href: item.targetUrl || "/shop",
    };
  }) : HERO_SLIDES;
  const count = slides.length;
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const swipeStart = useRef<number | null>(null);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);

  const rtl = dir === "rtl";
  const slide = slides[Math.min(index, Math.max(0, count - 1))] ?? HERO_SLIDES[0];
  const themeMeta = SLIDE_THEME[slide.id] || SLIDE_THEME.mountain;
  const product = products.find((item) => item.slug === slide.productSlug);
  const autoplay = !reduced && !paused;
  const running = autoplay && ready && inView && !holding;

  const go = useCallback((i: number) => setIndex((i + count) % count), [count]);
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    setIndex((current) => Math.min(current, Math.max(0, count - 1)));
  }, [count]);

  useEffect(() => {
    slides.forEach((s) => {
      new Image().src = s.image;
    });
  }, [slides]);

  const holdProps = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHolding(true),
    onPointerLeave: () => setHolding(false),
    onFocus: () => setHolding(true),
    onBlur: () => setHolding(false),
  };

  const arrowCls =
    "glass grid size-10 place-items-center rounded-full text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]";

  const productName = product
    ? pick(product.nameFa, product.nameEn, product.nameAr)
    : "";

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label={t.brand.full}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") (rtl ? prev : next)();
        if (e.key === "ArrowLeft") (rtl ? next : prev)();
      }}
      onPointerDown={(e) => {
        swipeStart.current = (e.target as HTMLElement).closest("a,button") ? null : e.clientX;
      }}
      onPointerUp={(e) => {
        if (swipeStart.current === null) return;
        const dx = e.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(dx) < 50) return;
        if (dx > 0 === rtl) next();
        else prev();
      }}
      onPointerCancel={() => (swipeStart.current = null)}
      className="on-media relative flex min-h-[100svh] touch-pan-y flex-col overflow-hidden bg-[#070b0e] text-[var(--fg)]"
    >
      {/* Background Photography */}
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.id}
          aria-hidden
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.05, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ scale: reduced ? 1 : 1.09 }}
            animate={{ scale: 1 }}
            transition={{ duration: SLIDE_MS / 1000 + 1, ease: "easeOut" }}
          >
            <img
              src={slide.image}
              alt=""
              draggable={false}
              className="size-full object-cover ltr:-scale-x-100"
              style={{ objectPosition: `${slide.focus} center` }}
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Atmospheric Readability Gradients + Per-Slide Accent Aura */}
      <div aria-hidden className={`absolute inset-0 transition-all duration-700 ${themeMeta.overlayClass}`} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30 transition-all duration-700"
        style={{
          background: `radial-gradient(720px 420px at 78% 22%, ${themeMeta.accentHex}33, transparent 70%)`,
        }}
      />
      {themeMeta.layout === "industry" && (
        <div aria-hidden className="topo-grid pointer-events-none absolute inset-0 opacity-35" />
      )}
      <div aria-hidden className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#070b0e]/80 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#070b0e] to-transparent" />

      {/* Distinct Slide Compositions */}
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-end px-5 pb-8 pt-28 md:px-8 lg:items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${slide.id}-${lang}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} / ${count}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="w-full"
            {...holdProps}
          >
            {/* SLIDE 1: MOUNTAIN — Asymmetric Editorial Split + Mini Telemetry Strip */}
            {themeMeta.layout === "editorial" && (
              <div className="grid items-end gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <span className="glass mb-5 inline-flex items-center gap-3 rounded-full px-4 py-2 text-[10px] font-bold text-[var(--accent)] sm:text-xs">
                    <Mountain className="size-3.5 text-[var(--accent-2)]" />
                    <span className="font-mono">{slide.badge[lang]}</span>
                  </span>

                  <h1 className="display text-[clamp(2.1rem,min(5.2vw,8.2vh),4.5rem)] font-black">
                    <SplitWords text={slide.title[lang]} start={ready} delay={0.1} />
                  </h1>

                  <p className="mt-5 max-w-xl text-sm leading-8 text-[var(--muted)] sm:text-base md:text-lg">
                    {slide.text[lang]}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
                    <MagneticButton href={slide.href} size="md">
                      {slide.cta[lang]}
                    </MagneticButton>
                    <MagneticButton href="/contact" size="md" variant="ghost" arrow={false}>
                      {t.hero.cta2}
                    </MagneticButton>
                  </div>

                  {/* Mini Trust Stats */}
                  <div className="mt-8 hidden grid-cols-3 gap-4 border-t border-white/10 pt-5 sm:grid max-w-lg">
                    {t.hero.mini.map((m) => (
                      <div key={m.l}>
                        <div className="font-latin text-xl font-black text-[var(--accent)]">
                          {m.v}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">{m.l}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {product && (
                  <div className="lg:col-span-5 lg:flex lg:justify-end">
                    <Link
                      href={`/product/${product.slug}`}
                      className="glass group block w-full max-w-sm rounded-3xl p-4 backdrop-blur-xl transition hover:border-[var(--accent)]"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-[var(--accent)]">
                        <span>{product.brandName}</span>
                        <span>{product.ipRating} · {product.powerOutput}</span>
                      </div>
                      <div className="mt-3 flex items-center gap-4">
                        <img
                          src={product.imagePrimary}
                          alt={productName}
                          className="size-20 shrink-0 rounded-2xl bg-[#0d141b] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-black text-white group-hover:text-[var(--accent)]">
                            {productName}
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-slate-300">
                            {product.freqBand}
                          </div>
                          <div className="mt-2 text-sm font-black text-[var(--accent)]">
                            {fmtPrice(product.price)}
                          </div>
                        </div>
                        <ArrowUpRight className="size-5 shrink-0 text-slate-300 transition group-hover:text-[var(--accent)] rtl:-scale-x-100" />
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* SLIDE 2: MARINE — Maritime Radar Badge & Floating Vessel Telemetry */}
            {themeMeta.layout === "marine" && (
              <div className="grid items-end gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/40 bg-sky-950/65 px-4 py-2 text-[10px] font-bold text-sky-300 backdrop-blur-md sm:text-xs">
                    <Anchor className="size-3.5 text-sky-400" />
                    <span className="font-mono">{slide.badge[lang]}</span>
                  </span>

                  <h1 className="display mt-5 text-[clamp(2.1rem,min(5vw,8vh),4.4rem)] font-black">
                    <SplitWords text={slide.title[lang]} start={ready} delay={0.1} />
                  </h1>

                  <p className="mt-5 max-w-xl text-sm leading-8 text-slate-300 sm:text-base md:text-lg">
                    {slide.text[lang]}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <MagneticButton href={slide.href} size="md">
                      {slide.cta[lang]}
                    </MagneticButton>
                    <Link
                      href="/category/marine"
                      className="glass rounded-full px-5 py-3 text-xs font-bold text-sky-200 transition hover:border-sky-400"
                    >
                      VHF Marine · CH-16
                    </Link>
                  </div>
                </div>

                {product && (
                  <div className="lg:col-span-5 lg:flex lg:justify-end">
                    <Link
                      href={`/product/${product.slug}`}
                      className="group relative block w-full max-w-sm overflow-hidden rounded-3xl border border-sky-400/30 bg-[#06131f]/80 p-5 backdrop-blur-xl transition hover:border-sky-400"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono rounded-full bg-sky-500/20 px-3 py-1 text-[10px] font-bold text-sky-300">
                          FLOAT &amp; FLASH · {product.ipRating}
                        </span>
                        <ArrowUpRight className="size-4 text-sky-300 rtl:-scale-x-100" />
                      </div>
                      <div className="mt-4 flex items-center gap-4">
                        <img
                          src={product.imagePrimary}
                          alt={productName}
                          className="size-24 shrink-0 rounded-2xl bg-[#091a2a] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                            {product.brandName} · {product.sku}
                          </div>
                          <div className="mt-1 truncate text-sm font-black text-white">
                            {productName}
                          </div>
                          <div className="mt-2 font-mono text-xs text-slate-300">
                            {product.rangeKm} · {fmt(product.channels)} CH
                          </div>
                          <div className="mt-2 text-sm font-black text-sky-300">
                            {fmtPrice(product.price)}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* SLIDE 3: CONVOY — Wide Bottom-Anchored Fleet Power Strip */}
            {themeMeta.layout === "convoy" && (
              <div className="max-w-4xl">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold text-orange-300 sm:text-xs">
                    <Truck className="size-3.5 text-orange-400" />
                    <span className="font-mono">{slide.badge[lang]}</span>
                  </span>
                  {product && (
                    <span className="font-mono rounded-full border border-orange-400/35 bg-orange-500/15 px-3.5 py-2 text-[10px] font-bold text-orange-200">
                      {product.powerOutput} · {product.rangeKm}
                    </span>
                  )}
                </div>

                <h1 className="display mt-5 text-[clamp(2.1rem,min(5vw,8vh),4.4rem)] font-black">
                  <SplitWords text={slide.title[lang]} start={ready} delay={0.1} />
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
                  {slide.text[lang]}
                </p>

                <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <MagneticButton href={slide.href} size="md">
                    {slide.cta[lang]}
                  </MagneticButton>
                  {product && (
                    <Link
                      href={`/product/${product.slug}`}
                      className="glass group inline-flex items-center gap-3 rounded-full px-4 py-2 transition hover:border-orange-400"
                    >
                      <img
                        src={product.imagePrimary}
                        alt={productName}
                        className="size-10 rounded-full object-cover"
                      />
                      <span className="text-xs font-extrabold text-white">
                        {productName}
                      </span>
                      <span className="font-mono text-xs font-black text-orange-300">
                        {fmtPrice(product.price)}
                      </span>
                      <ArrowUpRight className="size-4 text-slate-300 group-hover:text-orange-300 rtl:-scale-x-100" />
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* SLIDE 4: INDUSTRY — Technical Matrix & DMR Encryption Specs */}
            {themeMeta.layout === "industry" && (
              <div className="grid items-end gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/40 bg-emerald-950/70 px-4 py-2 text-[10px] font-bold text-emerald-300 backdrop-blur-md sm:text-xs">
                    <Factory className="size-3.5 text-emerald-400" />
                    <span className="font-mono">{slide.badge[lang]}</span>
                  </span>

                  <h1 className="display mt-5 text-[clamp(2.1rem,min(5vw,8vh),4.4rem)] font-black">
                    <SplitWords text={slide.title[lang]} start={ready} delay={0.1} />
                  </h1>

                  <p className="mt-5 max-w-xl text-sm leading-8 text-slate-300 sm:text-base">
                    {slide.text[lang]}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <MagneticButton href={slide.href} size="md">
                      {slide.cta[lang]}
                    </MagneticButton>
                    <Link
                      href="/category/dmr"
                      className="glass rounded-full px-5 py-3 text-xs font-bold text-emerald-300 hover:border-emerald-400"
                    >
                      DMR Tier II Systems
                    </Link>
                  </div>
                </div>

                {product && (
                  <div className="lg:col-span-5 lg:flex lg:justify-end">
                    <div className="glass w-full max-w-sm rounded-3xl border border-emerald-400/25 p-5 backdrop-blur-xl">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="rounded-2xl bg-black/40 p-3">
                          <Zap className="size-4 text-emerald-400" />
                          <div className="mt-1 font-mono text-xs font-black text-white">
                            {product.powerOutput}
                          </div>
                          <div className="text-[10px] text-slate-400">{t.product.power}</div>
                        </div>
                        <div className="rounded-2xl bg-black/40 p-3">
                          <BatteryCharging className="size-4 text-amber-400" />
                          <div className="mt-1 font-mono text-xs font-black text-white">
                            {product.batteryMah} mAh
                          </div>
                          <div className="text-[10px] text-slate-400">{t.product.battery}</div>
                        </div>
                      </div>
                      <Link
                        href={`/product/${product.slug}`}
                        className="mt-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/50 p-3 transition hover:border-emerald-400"
                      >
                        <img
                          src={product.imagePrimary}
                          alt={productName}
                          className="size-14 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-black text-white">
                            {productName}
                          </div>
                          <div className="mt-1 text-xs font-bold text-emerald-300">
                            {fmtPrice(product.price)}
                          </div>
                        </div>
                        <ArrowUpRight className="size-4 text-emerald-300 rtl:-scale-x-100" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SLIDE 5: NATURE — License-Free Outdoor Twin-Pack Composition */}
            {themeMeta.layout === "nature" && (
              <div className="grid items-end gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold text-emerald-300 sm:text-xs">
                      <Compass className="size-3.5 text-emerald-400" />
                      <span className="font-mono">{slide.badge[lang]}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1.5 text-[11px] font-bold text-emerald-300">
                      <ShieldCheck className="size-3.5" />
                      {t.product.licenseFree}
                    </span>
                  </div>

                  <h1 className="display mt-5 text-[clamp(2.1rem,min(5vw,8vh),4.4rem)] font-black">
                    <SplitWords text={slide.title[lang]} start={ready} delay={0.1} />
                  </h1>

                  <p className="mt-5 max-w-xl text-sm leading-8 text-slate-300 sm:text-base">
                    {slide.text[lang]}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <MagneticButton href={slide.href} size="md">
                      {slide.cta[lang]}
                    </MagneticButton>
                    <MagneticButton href="/shop?licenseFree=true" size="md" variant="ghost">
                      PMR446
                    </MagneticButton>
                  </div>
                </div>

                {product && (
                  <div className="lg:col-span-5 lg:flex lg:justify-end">
                    <Link
                      href={`/product/${product.slug}`}
                      className="glass group flex w-full max-w-sm items-center gap-4 rounded-3xl p-4 backdrop-blur-xl transition hover:border-emerald-400"
                    >
                      <img
                        src={product.imagePrimary}
                        alt={productName}
                        className="size-24 shrink-0 rounded-2xl bg-[#0d141b] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-400">
                          <Radio className="size-3" />
                          {product.freqBand}
                        </span>
                        <div className="mt-1 truncate text-sm font-black text-white">
                          {productName}
                        </div>
                        <div className="mt-1.5 text-sm font-black text-[var(--accent)]">
                          {fmtPrice(product.price)}
                        </div>
                      </div>
                      <ArrowUpRight className="size-5 shrink-0 text-slate-300 group-hover:text-emerald-300 rtl:-scale-x-100" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slider Controls */}
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-7 md:px-8">
        <div className="flex items-end gap-4">
          <div className="flex flex-1 gap-2 sm:gap-4">
            {slides.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={s.tab[lang]}
                  aria-current={active}
                  className="group flex-1 py-2 text-start"
                >
                  <span className="block h-1 overflow-hidden rounded-full bg-white/20">
                    {active && (
                      <span
                        key={`${index}-${autoplay}`}
                        onAnimationEnd={autoplay ? next : undefined}
                        className="block h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] ltr:origin-left rtl:origin-right"
                        style={
                          autoplay
                            ? {
                                animation: `slide-progress ${SLIDE_MS}ms linear forwards`,
                                animationPlayState: running ? "running" : "paused",
                              }
                            : undefined
                        }
                      />
                    )}
                  </span>
                  <span
                    className={`mt-2 hidden text-xs font-bold transition sm:block ${
                      active ? "text-[var(--fg)]" : "text-[var(--muted)] group-hover:text-[var(--fg)]"
                    }`}
                  >
                    {s.tab[lang]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2" dir={dir}>
            <button type="button" onClick={prev} aria-label="Previous slide" className={arrowCls}>
              {rtl ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
            </button>
            <button type="button" onClick={next} aria-label="Next slide" className={arrowCls}>
              {rtl ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
            </button>
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play" : "Pause"}
                className={arrowCls}
              >
                {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
