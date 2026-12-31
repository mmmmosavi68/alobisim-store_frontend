"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "@/i18n/LanguageContext";
import { EASE_IO } from "@/lib/motion";

const variants = {
  enter: (s: number) => ({ x: `${s * 100}%` }),
  show: { x: "0%" },
  exit: (s: number) => ({ x: `${s * -100}%` }),
};

export default function LangWipe() {
  const { switching, wipeSign } = useLang();

  return (
    <AnimatePresence custom={wipeSign}>
      {switching && (
        <motion.div
          key="lang-wipe"
          custom={wipeSign}
          variants={variants}
          initial="enter"
          animate="show"
          exit="exit"
          transition={{ duration: 0.28, ease: EASE_IO }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[130] bg-[var(--bg)]/90 backdrop-blur-md"
        >
          <div className="absolute inset-y-0 start-0 w-1 bg-gradient-to-b from-[var(--accent)] via-[var(--accent-hot)] to-[var(--accent-2)] shadow-[0_0_32px_var(--accent)]" />
          <div className="absolute inset-y-0 end-0 w-1 bg-gradient-to-b from-[var(--accent-2)] via-[var(--accent-hot)] to-[var(--accent)] shadow-[0_0_32px_var(--accent-2)]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
