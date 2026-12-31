"use client";

import Reveal from "./Reveal";
import SplitWords from "./SplitWords";

interface Props {
  eyebrow: string;
  title: string;
  sub?: string;
  center?: boolean;
}

export default function SectionHeading({
  eyebrow,
  title,
  sub,
  center = false,
}: Props) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <Reveal y={18}>
        <span className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)] sm:text-sm">
          <span className="inline-block h-1.5 w-6 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)]" />
          {eyebrow}
        </span>
      </Reveal>
      <h2 className="display mt-4 text-[clamp(1.85rem,4.4vw,3.35rem)] font-black text-[var(--fg)]">
        <SplitWords text={title} whenInView />
      </h2>
      {sub && (
        <Reveal delay={0.18} y={20}>
          <p
            className={
              center
                ? "mx-auto mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base"
                : "mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base"
            }
          >
            {sub}
          </p>
        </Reveal>
      )}
    </div>
  );
}
