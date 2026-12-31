"use client";

import { cn } from "@/lib/utils";

interface Props {
  variant?: "a" | "b" | "c";
  className?: string;
}

export default function Blobs({ variant = "a", className }: Props) {
  const palettes = {
    a: ["rgba(245,158,11,0.18)", "rgba(16,185,129,0.16)", "rgba(56,189,248,0.12)"],
    b: ["rgba(16,185,129,0.17)", "rgba(245,158,11,0.16)", "rgba(56,189,248,0.1)"],
    c: ["rgba(56,189,248,0.15)", "rgba(245,158,11,0.18)", "rgba(16,185,129,0.13)"],
  }[variant];

  const blob = (color: string) =>
    `radial-gradient(closest-side, ${color}, transparent)`;

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)",
        maskImage:
          "linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)",
      }}
    >
      <div
        className="anim-drift-a absolute -start-[12%] -top-[10%] size-[55vmax] max-h-[820px] max-w-[820px] rounded-full"
        style={{ background: blob(palettes[0]) }}
      />
      <div
        className="anim-drift-b absolute -bottom-[16%] -end-[10%] size-[52vmax] max-h-[780px] max-w-[780px] rounded-full"
        style={{ background: blob(palettes[1]) }}
      />
      <div
        className="anim-drift-a hidden md:block absolute start-[35%] top-[35%] size-[36vmax] max-h-[540px] max-w-[540px] rounded-full opacity-75"
        style={{ background: blob(palettes[2]) }}
      />
    </div>
  );
}
