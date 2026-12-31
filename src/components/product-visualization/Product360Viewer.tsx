import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type MutableRefObject,
  type PointerEvent,
} from "react";
import { useLang } from "@/i18n/LanguageContext";
import type { AccentTone } from "./product-visualization.types";
import ProductCanvas from "./ProductCanvas";

interface Product360ViewerProps {
  mode: "360" | "spatial";
  productName: string;
  image: string;
  frames?: string[];
  accent: AccentTone;
  inView: boolean;
  interactive: boolean;
  autoRotate: boolean;
  rotationSpeed: number;
  dragSensitivity: number;
  floating: boolean;
  targetAngleRef: MutableRefObject<number>;
  currentAngleRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number; active: boolean }>;
  onAngleDisplay?: (deg: number) => void;
  onFrameInfo?: (current: number, total: number) => void;
  onToggleAutoRotate?: () => void;
  onReset?: () => void;
  ariaLabel?: string;
}

export default function Product360Viewer({
  mode,
  productName,
  image,
  frames,
  accent,
  inView,
  interactive,
  autoRotate,
  rotationSpeed,
  dragSensitivity,
  floating,
  targetAngleRef,
  currentAngleRef,
  pointerRef,
  onAngleDisplay,
  onFrameInfo,
  onToggleAutoRotate,
  onReset,
  ariaLabel,
}: Product360ViewerProps) {
  const { pick } = useLang();
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const dragOrigin = useRef({ x: 0, startAngle: 0, active: false });

  const defaultLabel =
    ariaLabel ||
    pick(
      `${productName} — برای چرخش بکشید یا از کلیدهای جهت‌نمای چپ و راست استفاده کنید`,
      `${productName} — drag horizontally or use left and right arrow keys to rotate`,
      `${productName} — اسحب أفقياً أو استخدم أسهم اليسار واليمين للتدوير`
    );

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!interactive) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;

      dragOrigin.current = {
        x: e.clientX,
        startAngle: targetAngleRef.current,
        active: true,
      };
      setIsDragging(true);

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
    },
    [interactive, targetAngleRef]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!interactive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      pointerRef.current = { x: nx, y: ny, active: e.pointerType !== "touch" };

      if (!dragOrigin.current.active) return;

      const dx = e.clientX - dragOrigin.current.x;
      const degPerPx = (mode === "360" ? 0.55 : 0.16) * dragSensitivity;
      const nextAngle = dragOrigin.current.startAngle + dx * degPerPx;

      if (mode === "360") {
        targetAngleRef.current = nextAngle;
      } else {
        targetAngleRef.current = Math.max(-26, Math.min(26, nextAngle));
      }
    },
    [interactive, mode, dragSensitivity, pointerRef, targetAngleRef]
  );

  const endDrag = useCallback(
    (e?: PointerEvent<HTMLDivElement>) => {
      if (dragOrigin.current.active) {
        dragOrigin.current.active = false;
        setIsDragging(false);
        if (e) {
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            // ignore
          }
        }
      }
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    setIsHovered(false);
    pointerRef.current = { x: 0, y: 0, active: false };
    if (!dragOrigin.current.active) {
      setIsDragging(false);
    }
  }, [pointerRef]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (!interactive) return;
      const step = mode === "360" ? 15 : 8;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = targetAngleRef.current + step;
        targetAngleRef.current = mode === "360" ? next : Math.min(26, next);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const next = targetAngleRef.current - step;
        targetAngleRef.current = mode === "360" ? next : Math.max(-26, next);
      } else if (e.key === "Home" || e.key.toLowerCase() === "r") {
        e.preventDefault();
        onReset?.();
      } else if (e.key === " ") {
        e.preventDefault();
        onToggleAutoRotate?.();
      }
    },
    [interactive, mode, targetAngleRef, onReset, onToggleAutoRotate]
  );

  return (
    <div
      role="img"
      tabIndex={interactive ? 0 : -1}
      aria-label={defaultLabel}
      data-grab-stage={
        interactive ? (isDragging ? "grabbing" : "grab") : undefined
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      style={{ touchAction: interactive ? "pan-y" : "auto" }}
      className={`relative flex h-full w-full select-none items-center justify-center rounded-[2.25rem] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] ${
        interactive
          ? isDragging
            ? "cursor-grabbing"
            : "cursor-grab"
          : ""
      }`}
    >
      <ProductCanvas
        mode={mode}
        productName={productName}
        image={image}
        frames={frames}
        accent={accent}
        inView={inView}
        isDragging={isDragging}
        isHovered={isHovered}
        autoRotate={autoRotate}
        rotationSpeed={rotationSpeed}
        floating={floating}
        targetAngleRef={targetAngleRef}
        currentAngleRef={currentAngleRef}
        pointerRef={pointerRef}
        onAngleDisplay={onAngleDisplay}
        onFrameInfo={onFrameInfo}
      />
    </div>
  );
}
