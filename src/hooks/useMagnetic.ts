"use client";

import { useRef, type PointerEvent } from "react";
import { useMotionValue, useSpring } from "framer-motion";
import { useIsTouch, usePrefersReducedMotion } from "./useMedia";

export function useMagnetic<T extends HTMLElement>(strength = 0.28) {
  const ref = useRef<T>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 230, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 230, damping: 18, mass: 0.4 });
  const reduced = usePrefersReducedMotion();
  const touch = useIsTouch();

  const onPointerMove = (e: PointerEvent<T>) => {
    if (reduced || touch || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };

  const onPointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return { ref, style: { x: sx, y: sy }, onPointerMove, onPointerLeave };
}
