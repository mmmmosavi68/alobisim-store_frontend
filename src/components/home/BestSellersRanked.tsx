"use client";

import type { ProductRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/ui/ProductCard";
import Reveal from "@/components/ui/Reveal";
import Blobs from "@/components/ui/Blobs";

export default function BestSellersRanked({
  products,
}: {
  products: ProductRow[];
}) {
  const { t, fmt } = useLang();
  const top4 = products.filter((p) => p.isBestSeller).slice(0, 4);
  const list = top4.length === 4 ? top4 : products.slice(0, 4);

  return (
    <section className="relative px-6 py-20 md:py-28">
      <Blobs variant="b" className="opacity-55" />
      <div className="relative mx-auto max-w-7xl">
        <SectionHeading
          eyebrow={t.home.bestEyebrow}
          title={t.home.bestTitle}
          sub={t.home.bestSub}
          center
        />

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p, idx) => (
            <Reveal
              key={p.id}
              delay={idx * 0.1}
              className={idx % 2 === 1 ? "lg:mt-10" : ""}
            >
              <div className="relative">
                <span
                  aria-hidden
                  className="text-outline font-latin pointer-events-none absolute -top-9 start-3 z-0 text-6xl font-black leading-none opacity-65 select-none"
                >
                  0{fmt(idx + 1)}
                </span>
                <div className="relative z-10">
                  <ProductCard product={p} rank={idx + 1} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
