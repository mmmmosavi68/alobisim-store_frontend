"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useLang } from "@/i18n/LanguageContext";
import { EASE } from "@/lib/motion";

interface Props {
  children: ReactNode;
  delay?: number;
  y?: number;
  /** Horizontal offset automatically mirrored in RTL/LTR */
  x?: number;
  className?: string;
}

export default function Reveal({
  children,
  delay = 0,
  y = 32,
  x = 0,
  className,
}: Props) {
  const { sign } = useLang();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x: x * sign }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
