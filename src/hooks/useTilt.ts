"use client";

import { useCallback, useRef, type PointerEvent } from "react";
import { useIsTouch, usePrefersReducedMotion } from "./useMedia";

/**
 * 3D tilt + cursor-following spotlight. Writes CSS variables (--mx, --my, --rx, --ry)
 * consumed by `.spot` in globals.css.
 */
export function useTilt<T extends HTMLElement>(max = 6) {
  const ref = useRef<T>(null);
  const reduced = usePrefersReducedMotion();
  const touch = useIsTouch();

  const onPointerMove = useCallback(
    (e: PointerEvent<T>) => {
      const el = ref.current;
      if (!el || e.pointerType === "touch" || touch) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      if (reduced || max === 0) return;
      el.style.setProperty("--ry", `${(x / r.width - 0.5) * max * 2}deg`);
      el.style.setProperty("--rx", `${(0.5 - y / r.height) * max * 2}deg`);
    },
    [max, reduced, touch]
  );

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
