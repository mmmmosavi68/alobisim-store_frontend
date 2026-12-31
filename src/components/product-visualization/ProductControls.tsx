import { Layers, Pause, Play, RotateCcw } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";

interface ProductControlsProps {
  mode: "360" | "spatial";
  angleDeg: number;
  frameInfo?: { current: number; total: number } | null;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onReset: () => void;
  hasSecondaryView: boolean;
  activeView: "primary" | "secondary";
  onToggleView: () => void;
}

export default function ProductControls({
  mode,
  angleDeg,
  frameInfo,
  autoRotate,
  onToggleAutoRotate,
  onReset,
  hasSecondaryView,
  activeView,
  onToggleView,
}: ProductControlsProps) {
  const { pick } = useLang();

  const signedAngle = angleDeg > 0 ? `+${angleDeg}°` : `${angleDeg}°`;

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/65 px-3 py-2 text-[11px] font-bold text-slate-200 backdrop-blur-xl"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-2 font-mono">
        <span className="inline-flex items-center gap-1.5 text-amber-300">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          {mode === "360" && frameInfo
            ? `360° · ${String(frameInfo.current).padStart(2, "0")}/${String(frameInfo.total).padStart(2, "0")}`
            : `AZM ${signedAngle}`}
        </span>
        <span className="hidden text-slate-400 sm:inline">
          · {pick("بکشید یا ← →", "Drag or ← →", "اسحب أو ← →")}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {hasSecondaryView && (
          <button
            type="button"
            onClick={onToggleView}
            title={pick("تغییر نما", "Switch view", "تبديل العرض")}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white transition hover:border-amber-400 hover:text-amber-300"
          >
            <Layers className="size-3" />
            <span>
              {activeView === "primary"
                ? pick("نمای اصلی", "Primary", "الأساسي")
                : pick("نمای جانبی", "Kit View", "الملحقات")}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleAutoRotate}
          aria-label={
            autoRotate
              ? pick("توقف چرخش خودکار", "Pause auto motion", "إيقاف الحركة التلقائية")
              : pick("شروع چرخش خودکار", "Play auto motion", "تشغيل الحركة التلقائية")
          }
          className="grid size-7 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-amber-400 hover:text-amber-300"
        >
          {autoRotate ? <Pause className="size-3" /> : <Play className="size-3" />}
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label={pick("بازنشانی زاویه", "Reset angle", "إعادة ضبط الزاوية")}
          className="grid size-7 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-amber-400 hover:text-amber-300"
        >
          <RotateCcw className="size-3" />
        </button>
      </div>
    </div>
  );
}
