import { useLang } from "@/i18n/LanguageContext";
import { useStore } from "@/context/StoreContext";

/** Returns editable homepage copy from StoreSettings, with built-in translations as safe defaults. */
export function useHomeContent() {
  const { lang, t } = useLang();
  const { siteSettings } = useStore();
  let content: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(siteSettings["SiteContent:Home"] || "{}");
    content = (parsed?.[lang] ?? parsed ?? {}) as Record<string, unknown>;
  } catch {
    // A malformed optional CMS value must not break the storefront.
  }
  return { ...t.home, ...content } as typeof t.home;
}
