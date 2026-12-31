"use client";

import LogoMark from "@/components/ui/LogoMark";
import MagneticButton from "@/components/ui/MagneticButton";
import { useLang } from "@/i18n/LanguageContext";

export default function NotFound() {
  const { pick, t } = useLang();

  return (
    <div className="flex min-h-[85vh] flex-col items-center justify-center px-6 text-center pt-24">
      <LogoMark size={84} glow />
      <div className="font-mono mt-6 text-xs font-bold uppercase tracking-[0.26em] text-[var(--accent)]">
        CARRIER LOST · ERROR 404
      </div>
      <h1 className="display mt-3 text-3xl font-black text-[var(--fg)] sm:text-5xl">
        {pick(
          "فرکانس مورد نظر یافت نشد",
          "Frequency Not Found",
          "التردد المطلوب غير موجود"
        )}
      </h1>
      <p className="mt-4 max-w-md text-sm text-[var(--muted)]">
        {pick(
          "مسیر وارد شده در طیف الوبیسیم وجود ندارد. به خانه یا فروشگاه بازگردید.",
          "This route does not exist on the Alobisim spectrum. Return to base or browse the catalog.",
          "المسار المطلوب غير متوفر. يمكنك العودة للرئيسية أو تصفح المتجر."
        )}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <MagneticButton href="/" size="md">
          {t.nav.home}
        </MagneticButton>
        <MagneticButton href="/shop" size="md" variant="ghost" arrow={false}>
          {t.nav.shop}
        </MagneticButton>
      </div>
    </div>
  );
}
