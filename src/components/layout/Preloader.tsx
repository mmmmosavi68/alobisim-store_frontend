"use client";

import { useEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import LogoMark from "@/components/ui/LogoMark";
import { useLang } from "@/i18n/LanguageContext";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { EASE_IO } from "@/lib/motion";

function FreqCounter({ reduced }: { reduced: boolean }) {
  const [freq, setFreq] = useState(400.0);

  useEffect(() => {
    if (reduced) {
      setFreq(470.0);
      return;
    }
    const ctrl = animate(400, 470, {
      duration: 1.15,
      ease: "easeInOut",
      onUpdate: (n) => setFreq(n),
    });
    return () => ctrl.stop();
  }, [reduced]);

  return (
    <span className="font-mono text-lg font-bold tracking-wider text-[var(--accent)]">
      {freq.toFixed(2)} MHz
    </span>
  );
}

export default function Preloader({ onDone }: { onDone: () => void }) {
  const reduced = usePrefersReducedMotion();
  const { t } = useLang();
  const [phase, setPhase] = useState<"draw" | "split" | "done">("draw");
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    try {
      if (sessionStorage.getItem("alobisim-preloaded") === "1") {
        setPhase("done");
        doneRef.current();
        return;
      }
    } catch {
      // ignore
    }

    const a = window.setTimeout(() => setPhase("split"), reduced ? 250 : 1150);
    const r = window.setTimeout(() => {
      try {
        sessionStorage.setItem("alobisim-preloaded", "1");
      } catch {
        // ignore
      }
      doneRef.current();
    }, reduced ? 400 : 1400);
    const b = window.setTimeout(() => setPhase("done"), reduced ? 500 : 1950);

    return () => {
      clearTimeout(a);
      clearTimeout(r);
      clearTimeout(b);
    };
  }, [reduced]);

  const skip = () => {
    try {
      sessionStorage.setItem("alobisim-preloaded", "1");
    } catch {
      // ignore
    }
    setPhase("done");
    doneRef.current();
  };

  const splitting = phase === "split";

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <div className="fixed inset-0 z-[135] pointer-events-auto">
          {(["top", "bottom"] as const).map((half) => (
            <motion.div
              key={half}
              className={`fixed inset-x-0 h-1/2 bg-[#070b0e] ${
                half === "top" ? "top-0 border-b border-amber-500/20" : "bottom-0 border-t border-emerald-500/20"
              }`}
              initial={{ y: 0 }}
              animate={{ y: splitting ? (half === "top" ? "-100%" : "100%") : 0 }}
              transition={{ duration: 0.7, ease: EASE_IO }}
            />
          ))}

          <motion.div
            animate={{ opacity: splitting ? 0 : 1, scale: splitting ? 0.92 : 1 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 flex h-full flex-col items-center justify-center gap-5 px-6 text-center"
          >
            <LogoMark size={96} draw glow delay={0.05} duration={0.9} />
            <FreqCounter reduced={reduced} />
            <p className="text-xs font-semibold tracking-wider text-slate-400">
              {t.preloader.label}
            </p>
            <button
              type="button"
              onClick={skip}
              className="mt-2 rounded-full border border-white/15 px-4 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-amber-400 hover:text-white"
            >
              {t.preloader.skip}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
