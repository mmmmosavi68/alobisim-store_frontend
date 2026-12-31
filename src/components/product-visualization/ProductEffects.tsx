import { useEffect, useRef, type MutableRefObject } from "react";
import { useTheme } from "@/context/ThemeContext";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import type { AccentTone, EffectsVariant } from "./product-visualization.types";

interface ProductEffectsProps {
  variant: EffectsVariant;
  accent: AccentTone;
  inView: boolean;
  angleRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number; active: boolean }>;
  scrollBoostRef: MutableRefObject<number>;
}

interface SignalParticle {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

const ACCENT_RGB: Record<AccentTone, { primary: string; secondary: string }> = {
  amber: { primary: "245, 158, 11", secondary: "16, 185, 129" },
  emerald: { primary: "16, 185, 129", secondary: "56, 189, 248" },
  sky: { primary: "56, 189, 248", secondary: "245, 158, 11" },
};

/**
 * Independent RF Signal Propagation Canvas.
 * Renders concentric carrier waves, directional antenna lobes, spectrum ticks,
 * and pointer-reactive frequency particles completely independent of the product layer.
 */
export default function ProductEffects({
  variant,
  accent,
  inView,
  angleRef,
  pointerRef,
  scrollBoostRef,
}: ProductEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const reduced = usePrefersReducedMotion();

  const themeRef = useRef(theme);
  themeRef.current = theme;
  const variantRef = useRef(variant);
  variantRef.current = variant;
  const accentRef = useRef(accent);
  accentRef.current = accent;

  useEffect(() => {
    if (variant === "none") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const host = canvas.parentElement;
    if (!host) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let tick = 0;

    const particleCount = window.innerWidth < 768 ? 16 : 28;
    const particles: SignalParticle[] = Array.from(
      { length: particleCount },
      (_, idx) => ({
        angle: (idx / particleCount) * Math.PI * 2 + Math.random() * 0.4,
        dist: 0.24 + Math.random() * 0.24,
        speed: (0.0018 + Math.random() * 0.0024) * (idx % 2 === 0 ? 1 : -1),
        size: 1.1 + Math.random() * 1.8,
        alpha: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      })
    );

    const resize = () => {
      const rect = host.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (staticOnly: boolean) => {
      ctx.clearRect(0, 0, w, h);

      const palette = ACCENT_RGB[accentRef.current];
      const isDark = themeRef.current === "dark";
      const minDim = Math.min(w, h);
      const ptr = pointerRef.current;
      const yawRad = (angleRef.current * Math.PI) / 180;
      const boost = scrollBoostRef.current;

      const cx = w * 0.5 + (ptr.active ? ptr.x * 16 : 0) + Math.sin(yawRad) * 10;
      const cy = h * 0.48 + (ptr.active ? ptr.y * 12 : 0) + boost * 10;

      // 1. Dynamic Stage Ambient Lighting
      const glowRadius = minDim * 0.56;
      const bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
      bgGlow.addColorStop(
        0,
        `rgba(${palette.primary}, ${isDark ? 0.24 : 0.17})`
      );
      bgGlow.addColorStop(
        0.55,
        `rgba(${palette.secondary}, ${isDark ? 0.08 : 0.06})`
      );
      bgGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      // 2. Variant-specific Wireless Communication Visuals
      const curVariant = variantRef.current;

      if (curVariant === "rf-waves" || curVariant === "beacon-rings") {
        const waveOriginY = curVariant === "rf-waves" ? cy - minDim * 0.14 : cy;
        const ringCount = curVariant === "rf-waves" ? 4 : 3;

        for (let i = 0; i < ringCount; i++) {
          const progress = staticOnly
            ? (i + 0.4) / ringCount
            : ((tick * 0.28 + i / ringCount) % 1);
          const radius = minDim * (0.14 + progress * 0.38);
          const alpha = (1 - progress) * (isDark ? 0.34 : 0.26);

          ctx.strokeStyle = `rgba(${i % 2 === 0 ? palette.primary : palette.secondary}, ${alpha})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          if (curVariant === "rf-waves") {
            // Directional antenna arcs
            ctx.arc(cx, waveOriginY, radius, -Math.PI * 0.85, -Math.PI * 0.15);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, waveOriginY, radius, Math.PI * 0.15, Math.PI * 0.85);
          } else {
            ctx.arc(cx, waveOriginY, radius, 0, Math.PI * 2);
          }
          ctx.stroke();
        }
      }

      if (curVariant === "spectrum-arc" || curVariant === "rf-waves") {
        // Calibrated azimuth compass dial
        const dialR = minDim * 0.41;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(yawRad * 0.35 + (staticOnly ? 0 : tick * 0.06));
        ctx.strokeStyle = `rgba(${palette.primary}, ${isDark ? 0.24 : 0.22})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, dialR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Compass tick marks
        const ticks = 24;
        for (let t = 0; t < ticks; t++) {
          const a = (t / ticks) * Math.PI * 2;
          const major = t % 6 === 0;
          const r1 = dialR - (major ? 8 : 4);
          const r2 = dialR + (major ? 4 : 2);
          ctx.strokeStyle = major
            ? `rgba(${palette.primary}, ${isDark ? 0.55 : 0.45})`
            : `rgba(${palette.secondary}, ${isDark ? 0.25 : 0.2})`;
          ctx.lineWidth = major ? 1.6 : 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (curVariant === "spectrum-arc") {
        // Sweeping RF lobe arc
        const sweep = staticOnly ? 0.4 : tick * 0.7;
        const arcR = minDim * 0.33;
        ctx.strokeStyle = `rgba(${palette.secondary}, ${isDark ? 0.42 : 0.34})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, sweep, sweep + Math.PI * 0.42);
        ctx.stroke();
      }

      // 3. Drifting RF Carrier Particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!staticOnly) {
          p.angle += p.speed;
        }
        const orbitR =
          minDim * p.dist + Math.sin(tick * 1.4 + p.phase) * (staticOnly ? 0 : 8);
        const px = cx + Math.cos(p.angle + yawRad * 0.25) * orbitR;
        const py = cy + Math.sin(p.angle + yawRad * 0.25) * orbitR * 0.86;
        const color = i % 3 === 0 ? palette.secondary : palette.primary;

        ctx.fillStyle = `rgba(${color}, ${p.alpha * (isDark ? 0.85 : 0.7)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      tick += 0.016;
      drawFrame(false);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    if (reduced) {
      drawFrame(true);
      return () => {
        ro.disconnect();
      };
    }

    const start = () => {
      if (!raf && inView && !document.hidden) {
        raf = requestAnimationFrame(loop);
      }
    };
    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const onVis = () => (document.hidden ? stop() : start());

    document.addEventListener("visibilitychange", onVis);
    if (inView) start();
    else drawFrame(true);

    return () => {
      stop();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [variant, inView, reduced, angleRef, pointerRef, scrollBoostRef]);

  if (variant === "none") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
