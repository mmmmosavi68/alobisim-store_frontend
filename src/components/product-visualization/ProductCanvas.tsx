import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import type { AccentTone } from "./product-visualization.types";

interface ProductCanvasProps {
  mode: "360" | "spatial";
  productName: string;
  image: string;
  frames?: string[];
  accent: AccentTone;
  inView: boolean;
  isDragging: boolean;
  isHovered: boolean;
  autoRotate: boolean;
  rotationSpeed: number;
  floating: boolean;
  targetAngleRef: MutableRefObject<number>;
  currentAngleRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number; active: boolean }>;
  onAngleDisplay?: (deg: number) => void;
  onFrameInfo?: (current: number, total: number) => void;
}

const ACCENT_HEX: Record<AccentTone, string> = {
  amber: "#f59e0b",
  emerald: "#10b981",
  sky: "#38bdf8",
};

const ACCENT_RGBA: Record<AccentTone, string> = {
  amber: "rgba(245, 158, 11, 0.35)",
  emerald: "rgba(16, 185, 129, 0.35)",
  sky: "rgba(56, 189, 248, 0.35)",
};

/**
 * Dual-Engine Product Renderer:
 * 1) "360" mode: High-DPI HTML5 Canvas multi-angle sequence scrubber with
 *    lazy viewport preloading and cross-frame alpha smoothing.
 * 2) "spatial" mode: Physically damped 3D multi-plane depth presentation for
 *    authentic single-view hardware photography (no invented back angles).
 */
export default function ProductCanvas({
  mode,
  productName,
  image,
  frames,
  accent,
  inView,
  isDragging,
  isHovered,
  autoRotate,
  rotationSpeed,
  floating,
  targetAngleRef,
  currentAngleRef,
  pointerRef,
  onAngleDisplay,
  onFrameInfo,
}: ProductCanvasProps) {
  const reduced = usePrefersReducedMotion();

  // Refs for direct 60fps DOM manipulation without React re-renders
  const stage3dRef = useRef<HTMLDivElement>(null);
  const depthRimRef = useRef<HTMLDivElement>(null);
  const orbitRingRef = useRef<HTMLDivElement>(null);
  const specularRef = useRef<HTMLDivElement>(null);
  const fgRimRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  // Canvas ref for genuine 360-degree multi-frame sequences
  const canvas360Ref = useRef<HTMLCanvasElement>(null);
  const loadedFramesRef = useRef<HTMLImageElement[]>([]);
  const [framesLoaded, setFramesLoaded] = useState(0);
  const [imgReady, setImgReady] = useState(false);

  const isDraggingRef = useRef(isDragging);
  isDraggingRef.current = isDragging;
  const isHoveredRef = useRef(isHovered);
  isHoveredRef.current = isHovered;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const speedRef = useRef(rotationSpeed);
  speedRef.current = rotationSpeed;
  const floatingRef = useRef(floating);
  floatingRef.current = floating;

  const lastReportedDeg = useRef<number>(9999);
  const lastReportedFrame = useRef<number>(-1);

  // Preload 360° sequence only when visible in viewport
  useEffect(() => {
    if (mode !== "360" || !frames || frames.length === 0 || !inView) return;
    let cancelled = false;
    const imgs: HTMLImageElement[] = new Array(frames.length);
    let count = 0;

    frames.forEach((src, idx) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        imgs[idx] = img;
        count += 1;
        loadedFramesRef.current = imgs;
        setFramesLoaded(count);
      };
      img.src = src;
    });

    return () => {
      cancelled = true;
    };
  }, [mode, frames, inView]);

  // Main physics + render loop (pauses off-screen and on hidden tabs)
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();
    let idleClock = 0;
    let currentPitch = 0;

    const render360Canvas = (angleDeg: number) => {
      const canvas = canvas360Ref.current;
      const ctx = canvas?.getContext("2d");
      const imgs = loadedFramesRef.current;
      if (!canvas || !ctx || !frames || frames.length === 0) return;

      const host = canvas.parentElement;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const total = frames.length;
      const norm = ((angleDeg % 360) + 360) % 360;
      const exactIdx = (norm / 360) * total;
      const idxA = Math.floor(exactIdx) % total;
      const idxB = (idxA + 1) % total;
      const blend = exactIdx - Math.floor(exactIdx);

      const imgA = imgs[idxA];
      const imgB = imgs[idxB];

      const drawContained = (im: HTMLImageElement, alpha: number) => {
        if (!im || !im.complete || im.naturalWidth === 0) return;
        const scale = Math.min(
          rect.width / im.naturalWidth,
          rect.height / im.naturalHeight
        );
        const dw = im.naturalWidth * scale;
        const dh = im.naturalHeight * scale;
        const dx = (rect.width - dw) * 0.5;
        const dy = (rect.height - dh) * 0.5;
        ctx.globalAlpha = alpha;
        ctx.drawImage(im, dx, dy, dw, dh);
      };

      if (imgA) {
        drawContained(imgA, imgB ? 1 - blend : 1);
      }
      if (imgB && blend > 0.02) {
        drawContained(imgB, blend);
      }
      ctx.globalAlpha = 1;

      if (onFrameInfo && lastReportedFrame.current !== idxA) {
        lastReportedFrame.current = idxA;
        onFrameInfo(idxA + 1, total);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!reduced && inView && !document.hidden) {
        idleClock += dt;
      }

      if (mode === "360") {
        if (
          autoRotateRef.current &&
          !isDraggingRef.current &&
          !isHoveredRef.current &&
          !reduced
        ) {
          targetAngleRef.current += 28 * speedRef.current * dt;
        }
        // Spring smooth follow
        currentAngleRef.current +=
          (targetAngleRef.current - currentAngleRef.current) * Math.min(1, dt * 12);

        render360Canvas(currentAngleRef.current);

        // Subtle vertical pitch & float on 360 stage
        const ptr = pointerRef.current;
        const targetPitch = ptr.active && !reduced ? -ptr.y * 6 : 0;
        currentPitch += (targetPitch - currentPitch) * Math.min(1, dt * 8);
        const floatY =
          floatingRef.current && !reduced && !isDraggingRef.current
            ? Math.sin(idleClock * 1.65) * 6
            : 0;

        if (stage3dRef.current) {
          stage3dRef.current.style.transform = `perspective(1200px) translate3d(0, ${floatY.toFixed(2)}px, 0) rotateX(${currentPitch.toFixed(2)}deg)`;
        }
      } else {
        // SPATIAL 3D MODE (Single authentic image — physically clamped yaw)
        const MAX_YAW = 26;
        if (
          autoRotateRef.current &&
          !isDraggingRef.current &&
          !isHoveredRef.current &&
          !reduced
        ) {
          // Gentle Fizz-like rhythmic showcase sway
          targetAngleRef.current =
            Math.sin(idleClock * 0.75 * speedRef.current) * 14;
        } else if (!isDraggingRef.current) {
          // Clamp softly inside physical viewing cone
          targetAngleRef.current = Math.max(
            -MAX_YAW,
            Math.min(MAX_YAW, targetAngleRef.current)
          );
        }

        const ptr = pointerRef.current;
        const hoverYawBias =
          ptr.active && !isDraggingRef.current && !reduced ? ptr.x * 11 : 0;
        const desiredYaw = Math.max(
          -MAX_YAW,
          Math.min(MAX_YAW, targetAngleRef.current + hoverYawBias)
        );
        const desiredPitch =
          ptr.active && !reduced
            ? -ptr.y * 10
            : autoRotateRef.current && !reduced
              ? Math.cos(idleClock * 0.6) * 2.5
              : 0;

        const stiffness = isDraggingRef.current ? 18 : 8.5;
        currentAngleRef.current +=
          (desiredYaw - currentAngleRef.current) * Math.min(1, dt * stiffness);
        currentPitch +=
          (desiredPitch - currentPitch) * Math.min(1, dt * 8.5);

        const yaw = currentAngleRef.current;
        const pitch = currentPitch;
        const floatY =
          floatingRef.current && !reduced
            ? Math.sin(idleClock * 1.55) * (isDraggingRef.current ? 2 : 7)
            : 0;
        const scale = isDraggingRef.current ? 1.035 : isHoveredRef.current ? 1.02 : 1;

        if (stage3dRef.current) {
          stage3dRef.current.style.transform = `perspective(1200px) translate3d(0, ${floatY.toFixed(2)}px, 0) rotateY(${yaw.toFixed(2)}deg) rotateX(${pitch.toFixed(2)}deg) scale3d(${scale}, ${scale}, 1)`;
        }

        // Physical edge-extrusion rim shifts opposite to yaw/pitch for genuine thickness
        if (depthRimRef.current) {
          const rx = (-yaw * 0.55).toFixed(2);
          const ry = (pitch * 0.45).toFixed(2);
          depthRimRef.current.style.transform = `translate3d(${rx}px, ${ry}px, -20px)`;
        }

        // Background azimuth orbit ring parallax
        if (orbitRingRef.current) {
          const ox = (-yaw * 0.85).toFixed(2);
          const oy = (pitch * 0.7).toFixed(2);
          orbitRingRef.current.style.transform = `translate3d(${ox}px, ${oy}px, -38px) rotate(${(yaw * 0.6).toFixed(2)}deg)`;
        }

        // Foreground specular glass sheen tracking yaw + pointer
        if (specularRef.current) {
          const sx = 50 + yaw * 1.4 + (ptr.active ? ptr.x * 22 : 0);
          const sy = 42 - pitch * 1.5 + (ptr.active ? ptr.y * 22 : 0);
          specularRef.current.style.background = `radial-gradient(280px circle at ${sx.toFixed(1)}% ${sy.toFixed(1)}%, rgba(255,255,255,0.22), rgba(255,255,255,0.04) 45%, transparent 72%)`;
        }

        // Foreground hairline depth accent
        if (fgRimRef.current) {
          fgRimRef.current.style.transform = `translate3d(${(yaw * 0.35).toFixed(2)}px, ${(-pitch * 0.3).toFixed(2)}px, 22px)`;
        }

        // Dynamic cast shadow beneath device
        if (shadowRef.current) {
          const shX = (-yaw * 1.15).toFixed(2);
          const shScale = (0.94 - floatY * 0.008).toFixed(3);
          const shOpacity = (0.58 - floatY * 0.014).toFixed(3);
          shadowRef.current.style.transform = `translate3d(${shX}px, 0, 0) scaleX(${shScale})`;
          shadowRef.current.style.opacity = shOpacity;
        }
      }

      const rounded = Math.round(currentAngleRef.current);
      if (onAngleDisplay && rounded !== lastReportedDeg.current) {
        lastReportedDeg.current = rounded;
        onAngleDisplay(rounded);
      }

      if (inView && !document.hidden && !reduced) {
        raf = requestAnimationFrame(tick);
      }
    };

    if (reduced) {
      tick(performance.now());
      return;
    }

    const start = () => {
      if (!raf && inView && !document.hidden) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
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

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [mode, frames, framesLoaded, inView, reduced, targetAngleRef, currentAngleRef, pointerRef, onAngleDisplay, onFrameInfo]);

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Ground Contact Shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[7%] h-7 w-[62%] rounded-full blur-xl transition-opacity"
        style={{
          background:
            "radial-gradient(closest-side, rgba(0,0,0,0.72), rgba(0,0,0,0.22) 60%, transparent)",
        }}
      />

      {/* 3D Transform Stage */}
      <div
        ref={stage3dRef}
        className="relative flex h-[82%] w-[82%] items-center justify-center will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Deep Orbital Ring (Back Plane) */}
        <div
          ref={orbitRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-full border border-dashed opacity-50 will-change-transform"
          style={{ borderColor: ACCENT_RGBA[accent] }}
        />

        {mode === "360" ? (
          <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-white/15 bg-[#0c131a]/90 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
            <canvas
              ref={canvas360Ref}
              aria-label={productName}
              className="h-full w-full"
            />
            {frames && framesLoaded < frames.length && (
              <div className="pointer-events-none absolute bottom-3 end-3 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[10px] text-amber-300 backdrop-blur-md">
                {framesLoaded}/{frames.length}
              </div>
            )}
          </div>
        ) : (
          <div className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }}>
            {/* Physical Edge-Extrusion Slab (gives authentic 3D thickness when rotated) */}
            <div
              ref={depthRimRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[2.2rem] border will-change-transform"
              style={{
                borderColor: ACCENT_RGBA[accent],
                background:
                  "linear-gradient(145deg, rgba(16,24,33,0.98), rgba(6,10,14,0.98))",
                boxShadow: `0 28px 65px -16px rgba(0,0,0,0.85), 0 0 38px -12px ${ACCENT_RGBA[accent]}`,
              }}
            />

            {/* Primary Authentic Hardware Image Layer */}
            <div className="relative h-full w-full overflow-hidden rounded-[2.2rem] border border-white/15 bg-[#0b1117] shadow-2xl">
              <img
                src={image}
                alt={productName}
                draggable={false}
                decoding="async"
                onLoad={() => setImgReady(true)}
                className={`h-full w-full select-none object-cover transition-opacity duration-500 ${
                  imgReady ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Subtle Studio Vignette Mask */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 45%, transparent 52%, rgba(7,11,14,0.52) 100%)",
                }}
              />

              {/* Dynamic Specular Sheen */}
              <div
                ref={specularRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-300"
              />
            </div>

            {/* Foreground Parallax Bezel Highlight */}
            <div
              ref={fgRimRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-[1.85rem] border border-white/10 will-change-transform"
            >
              <span
                className="absolute end-4 top-4 size-2 rounded-full"
                style={{
                  backgroundColor: ACCENT_HEX[accent],
                  boxShadow: `0 0 12px ${ACCENT_HEX[accent]}`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
