"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed inset-x-0 top-0 z-[100] h-[2.5px] bg-gradient-to-r from-[var(--accent)] via-[var(--accent-hot)] to-[var(--accent-2)] shadow-[0_0_12px_rgba(245,158,11,0.75)]"
    />
  );
}
