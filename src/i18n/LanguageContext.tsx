"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fa, type Dict } from "./fa";
import { en } from "./en";
import { ar } from "./ar";

export type Lang = "fa" | "en" | "ar";
export type Dir = "rtl" | "ltr";

const DICTS: Record<Lang, Dict> = { fa, en, ar };
const LOCALES: Record<Lang, string> = {
  fa: "fa-IR",
  en: "en-US",
  ar: "ar-SA",
};

interface LanguageContextValue {
  lang: Lang;
  dir: Dir;
  /** +1 for RTL, -1 for LTR — mirrors horizontal reveal animations cleanly */
  sign: 1 | -1;
  t: Dict;
  switching: boolean;
  wipeSign: 1 | -1;
  setLang: (next: Lang) => void;
  fmt: (n: number) => string;
  fmtPrice: (toman: number) => string;
  pick: <T extends string>(faVal: T, enVal: T, arVal: T) => T;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "alobisim-lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fa");
  const [switching, setSwitching] = useState(false);
  const [wipeSign, setWipeSign] = useState<1 | -1>(1);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
      if (saved && (saved === "fa" || saved === "en" || saved === "ar")) {
        setLangState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const dir: Dir = lang === "en" ? "ltr" : "rtl";
  const sign: 1 | -1 = dir === "rtl" ? 1 : -1;

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dir;
  }, [lang, dir]);

  const setLang = useCallback(
    (next: Lang) => {
      if (next === lang || switching) return;
      const nextDir: Dir = next === "en" ? "ltr" : "rtl";
      setWipeSign(nextDir === "rtl" ? 1 : -1);
      setSwitching(true);

      window.setTimeout(() => {
        setLangState(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // ignore
        }
      }, 220);

      window.setTimeout(() => {
        setSwitching(false);
      }, 520);
    },
    [lang, switching]
  );

  const fmt = useCallback(
    (n: number) => {
      try {
        return new Intl.NumberFormat(LOCALES[lang]).format(n);
      } catch {
        return String(n);
      }
    },
    [lang]
  );

  const fmtPrice = useCallback(
    (toman: number) => {
      return `${fmt(toman)} ${DICTS[lang].product.toman}`;
    },
    [fmt, lang]
  );

  const pick = useCallback(
    <T extends string>(faVal: T, enVal: T, arVal: T): T => {
      if (lang === "en") return enVal;
      if (lang === "ar") return arVal;
      return faVal;
    },
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir,
      sign,
      t: DICTS[lang],
      switching,
      wipeSign,
      setLang,
      fmt,
      fmtPrice,
      pick,
    }),
    [lang, dir, sign, switching, wipeSign, setLang, fmt, fmtPrice, pick]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
