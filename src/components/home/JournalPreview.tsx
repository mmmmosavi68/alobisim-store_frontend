"use client";

import Link from "@/lib/router";
import { ArrowUpRight, Clock } from "lucide-react";
import type { BlogPostRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import { useHomeContent } from "@/hooks/useHomeContent";
import SectionHeading from "@/components/ui/SectionHeading";
import MagneticButton from "@/components/ui/MagneticButton";
import Reveal from "@/components/ui/Reveal";
import GlassCard from "@/components/ui/GlassCard";

export default function JournalPreview({ posts }: { posts: BlogPostRow[] }) {
  const { t, pick, fmt } = useLang();
  const home = useHomeContent();
  const shown = posts.slice(0, 3);

  return (
    <section className="relative px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={home.journalEyebrow}
            title={home.journalTitle}
          />
          <Reveal delay={0.1}>
            <MagneticButton href="/blog" variant="ghost">
              {home.journalAll}
            </MagneticButton>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {shown.map((post, idx) => (
            <Reveal key={post.id} delay={idx * 0.1}>
              <Link href={`/blog/${post.slug}`} className="block h-full">
                <GlassCard
                  tilt={4}
                  className="group flex h-full flex-col overflow-hidden p-4"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#0d141b]">
                    <img
                      src={post.image}
                      alt={pick(post.titleFa, post.titleEn, post.titleAr)}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105"
                    />
                    <span className="glass absolute start-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold text-[var(--accent)]">
                      {pick(post.categoryFa, post.categoryEn, post.categoryAr)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-3 pt-4">
                    <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                      <span>{pick(post.dateFa, post.dateEn, post.dateAr)}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {fmt(post.readMinutes)} {t.blog.minRead}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-extrabold leading-snug text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
                      {pick(post.titleFa, post.titleEn, post.titleAr)}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--muted)]">
                      {pick(post.excerptFa, post.excerptEn, post.excerptAr)}
                    </p>

                    <div className="mt-auto flex items-center gap-1.5 pt-4 text-xs font-bold text-[var(--accent)]">
                      <span>{t.blog.readMore}</span>
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                    </div>
                  </div>
                </GlassCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
