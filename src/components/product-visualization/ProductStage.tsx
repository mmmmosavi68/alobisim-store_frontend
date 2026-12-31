import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Radio } from "lucide-react";
import Link from "@/lib/router";
import { useLang } from "@/i18n/LanguageContext";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { InteractiveProductProps } from "./product-visualization.types";
import ProductEffects from "./ProductEffects";
import Product360Viewer from "./Product360Viewer";
import ProductControls from "./ProductControls";

export default function ProductStage({
  productName,
  subtitle,
  specBadge,
  image,
  secondaryImage,
  frames,
  mode = "auto",
  accent = "amber",
  effects = "rf-waves",
  autoRotate: initialAutoRotate = true,
  rotationSpeed = 1,
  dragSensitivity = 1,
  initialAngle = 0,
  floating = true,
  interactive = true,
  showControls = true,
  showTelemetry = true,
  href,
  inspectLabel,
  overlay,
  heightClass = "h-[420px] sm:h-[480px]",
  className,
  ariaLabel,
  onAngleChange,
}: InteractiveProductProps) {
  const { pick } = useLang();
  const reduced = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(true);
  const [autoRotate, setAutoRotate] = useState(initialAutoRotate && !reduced);
  const [angleDisplay, setAngleDisplay] = useState(initialAngle);
  const [frameInfo, setFrameInfo] = useState<{ current: number; total: number } | null>(
    null
  );
  const [activeView, setActiveView] = useState<"primary" | "secondary">("primary");

  const targetAngleRef = useRef(initialAngle);
  const currentAngleRef = useRef(initialAngle);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const scrollBoostRef = useRef(0);

  // Determine honest rendering mode based on actual authentic asset availability
  const resolvedMode = useMemo<"360" | "spatial">(() => {
    const validFrames = frames?.filter(Boolean) || [];
    if (mode === "360" && validFrames.length >= 4) return "360";
    if (mode === "auto" && validFrames.length >= 4) return "360";
    return "spatial";
  }, [mode, frames]);

  const activeImage =
    activeView === "secondary" && secondaryImage ? secondaryImage : image;

  useEffect(() => {
    setActiveView("primary");
  }, [image]);

  useEffect(() => {
    if (reduced) setAutoRotate(false);
  }, [reduced]);

  // Pause animation loops when stage is scrolled out of view
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.08 }
    );
    io.observe(el);

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const norm = Math.max(-1, Math.min(1, (center - window.innerHeight * 0.5) / window.innerHeight));
      scrollBoostRef.current = norm;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const handleAngleDisplay = useCallback(
    (deg: number) => {
      setAngleDisplay(deg);
      onAngleChange?.(deg);
    },
    [onAngleChange]
  );

  const handleFrameInfo = useCallback((current: number, total: number) => {
    setFrameInfo({ current, total });
  }, []);

  const handleReset = useCallback(() => {
    targetAngleRef.current = initialAngle;
  }, [initialAngle]);

  const handleToggleAuto = useCallback(() => {
    setAutoRotate((prev) => !prev);
  }, []);

  const handleToggleView = useCallback(() => {
    setActiveView((prev) => (prev === "primary" ? "secondary" : "primary"));
  }, []);

  return (
    <motion.div
      ref={stageRef}
      initial={reduced ? false : { opacity: 0, scale: 0.96, y: 20 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: EASE }}
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-[2.25rem] border border-[var(--border-strong)] p-4 sm:p-5 shadow-2xl",
        heightClass,
        className
      )}
      style={{ background: "var(--card-img-bg)" }}
    >
      {/* Independent Background RF Signal & Particles Canvas */}
      <ProductEffects
        variant={effects}
        accent={accent}
        inView={inView}
        angleRef={currentAngleRef}
        pointerRef={pointerRef}
        scrollBoostRef={scrollBoostRef}
      />

      {/* Top Telemetry Header */}
      <div className="relative z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        {showTelemetry && (
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 backdrop-blur-md">
            <Radio className="size-3.5 text-amber-400" />
            <span className="font-mono text-[10px] font-bold tracking-wider text-amber-300">
              {specBadge || (resolvedMode === "360" ? "360° STUDIO" : "3D SPATIAL STAGE")}
            </span>
          </div>
        )}

        {href && (
          <Link
            href={href}
            data-cursor
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:text-amber-300"
          >
            <span>
              {inspectLabel ||
                pick("بررسی کامل", "Inspect Specs", "معاينة المواصفات")}
            </span>
            <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
          </Link>
        )}
      </div>

      {/* Extra Custom Overlay Slot */}
      {overlay && <div className="relative z-20">{overlay}</div>}

      {/* Central Interactive Product Canvas / Spatial 3D Viewer */}
      <div className="relative z-10 min-h-0 flex-1">
        <Product360Viewer
          mode={resolvedMode}
          productName={productName}
          image={activeImage}
          frames={frames}
          accent={accent}
          inView={inView}
          interactive={interactive}
          autoRotate={autoRotate}
          rotationSpeed={rotationSpeed}
          dragSensitivity={dragSensitivity}
          floating={floating}
          targetAngleRef={targetAngleRef}
          currentAngleRef={currentAngleRef}
          pointerRef={pointerRef}
          onAngleDisplay={handleAngleDisplay}
          onFrameInfo={handleFrameInfo}
          onToggleAutoRotate={handleToggleAuto}
          onReset={handleReset}
          ariaLabel={ariaLabel}
        />
      </div>

      {/* Bottom Title + Interactive Controls */}
      <div className="relative z-20 space-y-2">
        {(subtitle || productName) && showTelemetry && (
          <div className="pointer-events-none px-1">
            {subtitle && (
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
                {subtitle}
              </div>
            )}
            <div className="truncate text-xs font-extrabold text-white sm:text-sm">
              {productName}
            </div>
          </div>
        )}

        {showControls && interactive && (
          <ProductControls
            mode={resolvedMode}
            angleDeg={angleDisplay}
            frameInfo={frameInfo}
            autoRotate={autoRotate}
            onToggleAutoRotate={handleToggleAuto}
            onReset={handleReset}
            hasSecondaryView={Boolean(secondaryImage && secondaryImage !== image)}
            activeView={activeView}
            onToggleView={handleToggleView}
          />
        )}
      </div>
    </motion.div>
  );
}
