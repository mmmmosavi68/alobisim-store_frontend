"use client";

import Link from "@/lib/router";
import { ArrowLeft, Clock } from "lucide-react";
import type { BlogPostRow } from "@/types/store";
import { useLang } from "@/i18n/LanguageContext";
import GlassCard from "@/components/ui/GlassCard";

export default function BlogArticleClient({
  post,
  related,
}: {
  post: BlogPostRow;
  related: BlogPostRow[];
}) {
  const { t, pick, fmt } = useLang();
  const title = pick(post.titleFa, post.titleEn, post.titleAr);
  const content = pick(post.contentFa, post.contentEn, post.contentAr);

  return (
    <article className="pb-24 pt-28 md:pt-36">
      {/* UNIQUE ARTICLE HERO: Telemetry Header + Wide Editorial Canvas */}
      <header className="mx-auto max-w-4xl px-6">
        <Link
          href="/blog"
          className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--fg)] hover:border-[var(--accent)]"
        >
          <ArrowLeft className="size-3.5 rtl:rotate-180" />
          {t.blog.backToBlog}
        </Link>

        <div className="mt-7 flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full bg-[var(--accent)]/15 px-3.5 py-1 font-bold text-[var(--accent)]">
            {pick(post.categoryFa, post.categoryEn, post.categoryAr)}
          </span>
          <span className="text-[var(--muted)]">
            {pick(post.dateFa, post.dateEn, post.dateAr)}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--muted)]">
            <Clock className="size-3.5" />
            {fmt(post.readMinutes)} {t.blog.minRead}
          </span>
        </div>

        <h1 className="display mt-5 text-[clamp(1.85rem,4.4vw,3.3rem)] font-black leading-tight text-[var(--fg)]">
          {title}
        </h1>

        <div className="mt-5 flex flex-wrap gap-2">
          {(post.tagsJson || []).map((tag) => (
            <span
              key={tag}
              className="font-mono rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[11px] font-semibold text-[var(--muted)]"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="mt-8 overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[#0d141b] shadow-2xl">
          <img
            src={post.image}
            alt={title}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto mt-12 max-w-3xl px-6">
        <div className="surface-card space-y-6 rounded-3xl p-7 sm:p-10">
          {content.split("\n\n").map((para, idx) => (
            <p
              key={idx}
              className="text-sm leading-8 text-[var(--fg)]/90 sm:text-base sm:leading-9"
            >
              {para}
            </p>
          ))}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-6">
          <h2 className="text-xl font-black text-[var(--fg)]">
            {t.blog.relatedTitle}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((rp) => (
              <Link key={rp.id} href={`/blog/${rp.slug}`}>
                <GlassCard tilt={3} className="group overflow-hidden p-4">
                  <img
                    src={rp.image}
                    alt={pick(rp.titleFa, rp.titleEn, rp.titleAr)}
                    className="aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                  <h3 className="mt-4 text-sm font-extrabold text-[var(--fg)] group-hover:text-[var(--accent)]">
                    {pick(rp.titleFa, rp.titleEn, rp.titleAr)}
                  </h3>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
