"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "@/lib/router";
import { MotionConfig } from "framer-motion";
import { useLang } from "@/i18n/LanguageContext";
import { ReadyContext } from "@/context/ReadyContext";
import { ScrollTrigger } from "@/lib/gsap";
import Preloader from "./Preloader";
import SmoothScroll, { getLenis } from "./SmoothScroll";
import ScrollProgress from "./ScrollProgress";
import CustomCursor from "./CustomCursor";
import LangWipe from "./LangWipe";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import SearchModal from "./SearchModal";
import QuickViewModal from "@/components/ui/QuickViewModal";

export default function AppShell({ children }: { children: ReactNode }) {
  const { t, lang } = useLang();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);

    const id = window.setTimeout(() => ScrollTrigger.refresh(), 220);
    return () => clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    return () => clearTimeout(id);
  }, [lang]);

  return (
    <MotionConfig reducedMotion="user">
      <ReadyContext.Provider value={ready}>
        <Preloader onDone={() => setReady(true)} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[var(--accent-fg)]"
        >
          {t.nav.skip}
        </a>
        <SmoothScroll locked={!ready} />
        <ScrollProgress />
        <CustomCursor />
        <LangWipe />
        <Navbar />
        <CartDrawer />
        <SearchModal />
        <QuickViewModal />
        <main id="main" className="min-h-screen">
          {children}
        </main>
        <Footer />
      </ReadyContext.Provider>
    </MotionConfig>
  );
}
