"use client";

import { Fragment, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { EASE } from "@/lib/motion";

interface Props {
  /** Words wrapped in *asterisks* render with .text-gradient */
  text: string;
  className?: string;
  start?: boolean;
  whenInView?: boolean;
  delay?: number;
  stagger?: number;
}

/**
 * Word-by-word masked reveal. Splits ONLY on whitespace so Persian/Arabic
 * letter joining remains completely intact.
 */
export default function SplitWords({
  text,
  className,
  start = true,
  whenInView = false,
  delay = 0,
  stagger = 0.075,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });
  const go = start && (!whenInView || inView);
  const segments = text.split(/(\*[^*]+\*)/).filter(Boolean);
  let i = 0;

  return (
    <span ref={ref} className={className}>
      {segments.map((seg, si) => {
        const grad = seg.startsWith("*") && seg.endsWith("*");
        const words = (grad ? seg.slice(1, -1) : seg).split(/\s+/).filter(Boolean);
        return (
          <Fragment key={si}>
            {words.map((w) => {
              const idx = i++;
              return (
                <Fragment key={idx}>
                <span
                  className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
                >
                  <motion.span
                    className={
                      grad ? "text-gradient inline-block px-[0.04em]" : "inline-block"
                    }
                    initial={{ y: "112%", opacity: 0 }}
                    animate={go ? { y: "0%", opacity: 1 } : {}}
                    transition={{
                      duration: 0.85,
                      delay: delay + idx * stagger,
                      ease: EASE,
                    }}
                  >
                    {w}
                  </motion.span>
                </span>{" "}
                </Fragment>
              );
            })}
          </Fragment>
        );
      })}
    </span>
  );
}
