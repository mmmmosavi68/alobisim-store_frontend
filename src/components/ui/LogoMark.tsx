"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { EASE_IO } from "@/lib/motion";

interface Props {
  size?: number;
  draw?: boolean;
  delay?: number;
  duration?: number;
  glow?: boolean;
  className?: string;
}

/** Alobisim custom RF Signal-Tower "A" monogram with self-drawing carrier wave arcs. */
export default function LogoMark({
  size = 44,
  draw = false,
  delay = 0.1,
  duration = 1.2,
  glow = false,
  className,
}: Props) {
  const uid = useId().replace(/:/g, "");

  const pathProps = (extraDelay: number) =>
    draw
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: {
            pathLength: { duration, delay: delay + extraDelay, ease: EASE_IO },
            opacity: { duration: 0.25, delay: delay + extraDelay },
          },
        }
      : {};

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
      style={
        glow
          ? { filter: "drop-shadow(0 0 22px rgba(245, 158, 11, 0.35))" }
          : undefined
      }
    >
      <defs>
        <linearGradient id={`alo-grad-${uid}`} x1="12" y1="108" x2="108" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="52%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>

      {/* Outer RF emission arc */}
      <motion.path
        d="M28 46C34 26 48 16 60 16C72 16 86 26 92 46"
        stroke={`url(#alo-grad-${uid})`}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.45"
        {...pathProps(0.25)}
      />
      {/* Inner RF emission arc */}
      <motion.path
        d="M39 50C44 37 52 30 60 30C68 30 76 37 81 50"
        stroke={`url(#alo-grad-${uid})`}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.78"
        {...pathProps(0.15)}
      />
      {/* Architectural Antenna "A" Frame */}
      <motion.path
        d="M26 102L57 38C58.4 35.1 61.6 35.1 63 38L94 102"
        stroke={`url(#alo-grad-${uid})`}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...pathProps(0)}
      />
      {/* Signal Bridge Crossbar */}
      <motion.path
        d="M41 78H79"
        stroke={`url(#alo-grad-${uid})`}
        strokeWidth="7"
        strokeLinecap="round"
        {...pathProps(0.2)}
      />
      {/* Core Beacon Node */}
      <motion.circle
        cx="60"
        cy="18"
        r="5.5"
        fill="#10B981"
        initial={draw ? { scale: 0, opacity: 0 } : undefined}
        animate={draw ? { scale: 1, opacity: 1 } : undefined}
        transition={{ delay: delay + 0.5, duration: 0.45 }}
      />
    </svg>
  );
}
