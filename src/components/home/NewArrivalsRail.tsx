"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ProductRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/ui/ProductCard";

export default function NewArrivalsRail({
  products,
}: {
  products: ProductRow[];
}) {
  const { dir } = useLang();
  const home = useHomeContent();
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, scrollLeft: 0 });
  const dragMoved = useRef(false);

  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.3 });
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);

  // جدیدترین‌ها اول، و در صورت کم بودن تعداد، با بقیه محصولات تا ۸ مورد تکمیل می‌شود
  const list = [
    ...products.filter((p) => p.isNewArrival),
    ...products.filter((p) => !p.isNewArrival),
  ].slice(0, 8);

  const onScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) {
      setProgress(0);
      return;
    }
    const raw = Math.abs(el.scrollLeft) / max;
    setProgress(Math.min(1, Math.max(0, raw)));
  };

  // یک کارت به جلو یا عقب؛ در انتهای ریل به ابتدا برمی‌گردد
  const scrollByStep = useCallback(
    (direction: -1 | 1) => {
      const el = railRef.current;
      const card = el?.firstElementChild as HTMLElement | null;
      if (!el || !card) return;
      const sign = dir === "rtl" ? -1 : 1;
      const max = el.scrollWidth - el.clientWidth;
      const pos = Math.abs(el.scrollLeft);

      if (direction === 1 && pos >= max - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else if (direction === -1 && pos <= 8) {
        el.scrollTo({ left: max * sign, behavior: "smooth" });
      } else {
        el.scrollBy({
          left: direction * sign * (card.offsetWidth + 20),
          behavior: "smooth",
        });
      }
    },
    [dir]
  );

  const autoplay =
    !reduced && !paused && !hovered && !focused && !touching && !dragging && inView;

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(() => {
      if (!document.hidden) scrollByStep(1);
    }, 3000);
    return () => window.clearInterval(id);
  }, [autoplay, scrollByStep]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const el = railRef.current;
    if (!el) return;
    setDragging(true);
    dragMoved.current = false;
    dragStart.current = { x: e.clientX, scrollLeft: el.scrollLeft };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging || !railRef.current) return;
    const dx = e.clientX - dragStart.current.x;
    if (Math.abs(dx) > 6) dragMoved.current = true;
    railRef.current.scrollLeft = dragStart.current.scrollLeft - dx;
  };

  const onPointerUp = () => setDragging(false);

  return (
    <section ref={sectionRef} className="relative overflow-hidden py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={home.newEyebrow}
            title={home.newTitle}
            sub={home.newSub}
          />

          <div className="flex items-center gap-2.5">
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? "Play auto scroll" : "Pause auto scroll"}
                className="glass grid size-11 place-items-center rounded-full text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Previous"
              className="glass grid size-11 place-items-center rounded-full text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {dir === "rtl" ? (
                <ChevronRight className="size-5" />
              ) : (
                <ChevronLeft className="size-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Next"
              className="glass grid size-11 place-items-center rounded-full text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {dir === "rtl" ? (
                <ChevronLeft className="size-5" />
              ) : (
                <ChevronRight className="size-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Rail */}
      <div
        className="mx-auto mt-10 max-w-7xl"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
      >
      <div
        ref={railRef}
        tabIndex={0}
        onScroll={onScroll}
        onClickCapture={(e) => {
          if (dragMoved.current) {
            e.preventDefault();
            e.stopPropagation();
            dragMoved.current = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") scrollByStep(dir === "rtl" ? -1 : 1);
          if (e.key === "ArrowLeft") scrollByStep(dir === "rtl" ? 1 : -1);
        }}
        className={`flex gap-5 overflow-x-auto scroll-px-6 px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? "cursor-grabbing select-none" : "cursor-grab snap-x snap-mandatory"
        }`}
      >
        {list.map((p) => (
          <div
            key={p.id}
            className="w-[82vw] shrink-0 snap-start sm:w-[320px] lg:w-[340px]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      </div>

      {/* Progress Hairline */}
      <div className="mx-auto mt-6 max-w-7xl px-6">
        <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] transition-all duration-150"
            style={{
              width: `${Math.max(18, progress * 100)}%`,
            }}
          />
        </div>
      </div>
    </section>
  );
}
