"use client";

import { useLang } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";

interface Props {
  flip?: boolean;
  className?: string;
}

const GRAD = "linear-gradient(90deg, #f59e0b, #fb923c, #10b981, #f59e0b)";

/** Angled RF Signal Ribbon divider between major homepage bands. */
export default function SignalDivider({ flip = false, className }: Props) {
  const { dir } = useLang();
  const style = {
    transform: `scale(${dir === "rtl" ? -1 : 1}, ${flip ? -1 : 1})`,
  };

  const band = (clip: string, opacity: number, duration: string) => (
    <div className="absolute inset-0" style={{ clipPath: clip, opacity }}>
      <div
        className="absolute inset-y-0 left-0 w-[200%]"
        style={{
          backgroundImage: GRAD,
          backgroundSize: "50% 100%",
          animation: `ribbon-slide ${duration} linear infinite`,
          ["--dir" as string]: -1,
        }}
      />
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative z-10 -my-4 h-16 w-full overflow-hidden md:-my-8 md:h-28",
        className
      )}
    >
      <div className="absolute inset-0" style={style}>
        {band("polygon(0 62%, 100% 0, 100% 22%, 0 100%)", 0.35, "28s")}
        {band("polygon(0 84%, 100% 34%, 100% 42%, 0 100%)", 0.72, "20s")}
      </div>
    </div>
  );
}
