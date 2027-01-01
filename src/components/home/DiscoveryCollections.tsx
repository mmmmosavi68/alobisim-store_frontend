"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Flame, Radio, ShieldCheck, Star } from "lucide-react";
import type { ProductRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/ui/ProductCard";

type TabId = "popular" | "discounted" | "dmr" | "licenseFree";

export default function DiscoveryCollections({
  products,
}: {
  products: ProductRow[];
}) {
  const { dir } = useLang();
  const home = useHomeContent();
  const [activeTab, setActiveTab] = useState<TabId>("popular");
  const railRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => {
    if (activeTab === "discounted") {
      return products.filter((p) => Boolean(p.discountPercent));
    }
    if (activeTab === "dmr") {
      return products.filter(
        (p) =>
          p.categorySlug === "dmr" ||
          p.modulation.toLowerCase().includes("dmr")
      );
    }
    if (activeTab === "licenseFree") {
      return products.filter((p) => p.licenseFree);
    }
    return [...products].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  }, [products, activeTab]);

  const scrollStep = (direction: -1 | 1) => {
    const el = railRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const sign = dir === "rtl" ? -1 : 1;
    el.scrollBy({
      left: direction * sign * (card.offsetWidth + 20),
      behavior: "smooth",
    });
  };

  const tabs: { id: TabId; label: string; icon: typeof Star }[] = [
    { id: "popular", label: home.discoveryTabs.popular, icon: Star },
    { id: "discounted", label: home.discoveryTabs.discounted, icon: Flame },
    { id: "dmr", label: home.discoveryTabs.dmr, icon: Radio },
    { id: "licenseFree", label: home.discoveryTabs.licenseFree, icon: ShieldCheck },
  ];

  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={home.discoveryEyebrow}
            title={home.discoveryTitle}
          />

          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-fg)] shadow-md"
                      : "glass text-[var(--fg)] hover:border-[var(--accent)]"
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            <div className="ms-2 hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollStep(-1)}
                aria-label="Previous"
                className="glass grid size-10 place-items-center rounded-full text-[var(--fg)] hover:border-[var(--accent)]"
              >
                {dir === "rtl" ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
              </button>
              <button
                type="button"
                onClick={() => scrollStep(1)}
                aria-label="Next"
                className="glass grid size-10 place-items-center rounded-full text-[var(--fg)] hover:border-[var(--accent)]"
              >
                {dir === "rtl" ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
              </button>
            </div>
          </div>
        </div>

        <div
          ref={railRef}
          className="mt-10 flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((p) => (
            <div
              key={p.id}
              className="w-[82vw] shrink-0 snap-start sm:w-[300px] lg:w-[320px]"
            >
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
