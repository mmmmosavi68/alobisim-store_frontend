"use client";

import Link from "@/lib/router";
import { ArrowUpRight, BookOpen, Clock } from "lucide-react";
import type { BlogPostRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import SplitWords from "@/components/ui/SplitWords";
import Reveal from "@/components/ui/Reveal";
import GlassCard from "@/components/ui/GlassCard";
import Blobs from "@/components/ui/Blobs";

export default function BlogListClient({ posts }: { posts: BlogPostRow[] }) {
  const { t, pick, fmt } = useLang();
  const lead = posts[0];
  const rest = posts.slice(1);

  return (
    <div className="pb-24">
      {/* UNIQUE BLOG HERO: Editorial Lead Spotlight */}
      <section className="relative overflow-hidden border-b border-[var(--border)] px-6 pb-16 pt-32 md:pt-40">
        <Blobs variant="b" className="opacity-55" />
        <div className="relative mx-auto max-w-7xl">
          <span className="glass font-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--accent)]">
            <BookOpen className="size-3.5" />
            {t.blog.eyebrow}
          </span>
          <h1 className="display mt-4 max-w-4xl text-[clamp(2.1rem,5vw,4rem)] font-black text-[var(--fg)]">
            <SplitWords text={t.blog.title} />
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-[var(--muted)] sm:text-base">
            {t.blog.sub}
          </p>

          {lead && (
            <Reveal delay={0.15} className="mt-10">
              <Link href={`/blog/${lead.slug}`} className="block">
                <GlassCard
                  tilt={2.5}
                  className="group grid overflow-hidden lg:grid-cols-12"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0d141b] lg:col-span-7 lg:aspect-auto">
                    <img
                      src={lead.image}
                      alt={pick(lead.titleFa, lead.titleEn, lead.titleAr)}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-5">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 font-bold text-[var(--accent)]">
                        {pick(lead.categoryFa, lead.categoryEn, lead.categoryAr)}
                      </span>
                      <span className="text-[var(--muted)]">
                        {pick(lead.dateFa, lead.dateEn, lead.dateAr)}
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-black leading-snug text-[var(--fg)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                      {pick(lead.titleFa, lead.titleEn, lead.titleAr)}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                      {pick(lead.excerptFa, lead.excerptEn, lead.excerptAr)}
                    </p>
                    <div className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-[var(--accent)]">
                      <span>{t.blog.readMore}</span>
                      <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                    </div>
                  </div>
                </GlassCard>
              </Link>
            </Reveal>
          )}
        </div>
      </section>

      {/* Articles Grid */}
      <section className="mx-auto mt-14 max-w-7xl px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {rest.map((post, i) => (
            <Reveal key={post.id} delay={i * 0.1}>
              <Link href={`/blog/${post.slug}`} className="block h-full">
                <GlassCard
                  tilt={4}
                  className="group flex h-full flex-col overflow-hidden p-4"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#0d141b]">
                    <img
                      src={post.image}
                      alt={pick(post.titleFa, post.titleEn, post.titleAr)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-3 pt-4">
                    <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                      <span className="font-bold text-[var(--accent)]">
                        {pick(post.categoryFa, post.categoryEn, post.categoryAr)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {fmt(post.readMinutes)} {t.blog.minRead}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-extrabold leading-snug text-[var(--fg)] group-hover:text-[var(--accent)]">
                      {pick(post.titleFa, post.titleEn, post.titleAr)}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-6 text-[var(--muted)]">
                      {pick(post.excerptFa, post.excerptEn, post.excerptAr)}
                    </p>
                  </div>
                </GlassCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
