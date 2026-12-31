"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useIsTouch, usePrefersReducedMotion } from "@/hooks/useMedia";

const INTERACTIVE =
  "a,button,[role='button'],input,textarea,select,label,[data-cursor]";

export default function CustomCursor() {
  const touch = useIsTouch();
  const reduced = usePrefersReducedMotion();
  const [hover, setHover] = useState(false);
  const [onGrabStage, setOnGrabStage] = useState(false);
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: reduced ? 900 : 210, damping: 22, mass: 0.45 });
  const ry = useSpring(y, { stiffness: reduced ? 900 : 210, damping: 22, mass: 0.45 });

  useEffect(() => {
    if (touch) return;
    document.documentElement.classList.add("has-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      setHover(Boolean(target?.closest(INTERACTIVE)));
      setOnGrabStage(Boolean(target?.closest("[data-grab-stage]")));
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [touch, x, y]);

  if (touch || !visible || onGrabStage) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[140]">
      <motion.div
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: hover ? 44 : 26,
          height: hover ? 44 : 26,
          scale: down ? 0.85 : 1,
          borderColor: hover ? "var(--accent)" : "var(--accent-2)",
        }}
        transition={{ duration: 0.2 }}
        className="fixed rounded-full border-2 opacity-80"
      />
      <motion.div
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ scale: hover ? 0.4 : 1 }}
        className="fixed size-2 rounded-full bg-[var(--accent)]"
      />
    </div>
  );
}
