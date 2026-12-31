"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { useTilt } from "@/hooks/useTilt";
import { cn } from "@/lib/utils";

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tilt?: number;
}

export default function GlassCard({
  children,
  className,
  tilt = 5,
  ...rest
}: Props) {
  const t = useTilt<HTMLDivElement>(tilt);

  return (
    <div
      ref={t.ref}
      onPointerMove={t.onPointerMove}
      onPointerLeave={t.onPointerLeave}
      className={cn("spot glass rounded-3xl", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
