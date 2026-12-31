"use client";

import type { ReactNode } from "react";
import Link from "@/lib/router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useMagnetic } from "@/hooks/useMagnetic";
import { cn } from "@/lib/utils";

interface Props {
  href?: string;
  externalHref?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "emerald";
  size?: "sm" | "md" | "lg";
  arrow?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

const sizes = {
  sm: "px-4 py-2 text-xs sm:text-sm",
  md: "px-6 py-3 text-sm sm:text-base",
  lg: "px-8 py-3.5 text-base sm:text-lg",
};

const variants = {
  primary:
    "text-[var(--accent-fg)] bg-[linear-gradient(110deg,var(--accent)_0%,var(--accent-hot)_52%,var(--accent-2)_100%)] bg-[length:200%_100%] bg-[position:0_0] hover:bg-[position:100%_0] shadow-[0_10px_32px_-12px_rgba(245,158,11,0.75)] hover:shadow-[0_16px_44px_-10px_rgba(245,158,11,0.55)]",
  emerald:
    "text-[#070b0e] bg-[linear-gradient(110deg,#10b981_0%,#2dd4bf_100%)] shadow-[0_10px_30px_-10px_rgba(16,185,129,0.65)]",
  ghost:
    "text-[var(--fg)] glass hover:border-[var(--accent)]/60 hover:shadow-[0_14px_40px_-16px_rgba(245,158,11,0.4)]",
};

export default function MagneticButton({
  href,
  externalHref,
  onClick,
  variant = "primary",
  size = "md",
  arrow = true,
  type = "button",
  disabled,
  className,
  children,
}: Props) {
  const m = useMagnetic<HTMLDivElement>(0.25);

  const cls = cn(
    "group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-bold transition-all duration-500 ease-[var(--ease-expo)] active:scale-[0.96] disabled:pointer-events-none disabled:opacity-55",
    sizes[size],
    variants[variant],
    className
  );

  const inner = (
    <>
      {variant === "primary" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      {arrow && (
        <ArrowRight className="relative z-10 size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
      )}
    </>
  );

  return (
    <motion.div
      ref={m.ref}
      style={m.style}
      onPointerMove={m.onPointerMove}
      onPointerLeave={m.onPointerLeave}
      className="inline-block"
    >
      {href ? (
        <Link href={href} className={cls} onClick={onClick}>
          {inner}
        </Link>
      ) : externalHref ? (
        <a href={externalHref} className={cls} target="_blank" rel="noreferrer">
          {inner}
        </a>
      ) : (
        <button type={type} onClick={onClick} disabled={disabled} className={cls}>
          {inner}
        </button>
      )}
    </motion.div>
  );
}
