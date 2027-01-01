"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/lib/router";
import { usePathname } from "@/lib/router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Moon,
  Radio,
  Search,
  ShoppingBag,
  Sun,
  User,
} from "lucide-react";
import LogoMark from "@/components/ui/LogoMark";
import { useLang, type Lang } from "@/i18n/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { BRANDS, CATEGORIES } from "@/data/catalog";
import { PRODUCTS } from "@/data/store";
import { EASE, EASE_IO } from "@/lib/motion";
import { getLenis } from "./SmoothScroll";

const LANG_OPTIONS: { id: Lang; label: string }[] = [
  { id: "fa", label: "FA" },
  { id: "en", label: "EN" },
  { id: "ar", label: "AR" },
];

export default function Navbar() {
  const { t, lang, setLang, pick, fmt } = useLang();
  const { theme, toggleTheme } = useTheme();
  const { cartCount, wishlist, setCartOpen, setSearchOpen, siteSettings } = useStore();
  let headerContent: any = {};
  try { headerContent = JSON.parse(siteSettings["SiteContent:HeaderFooter"] || "{}"); } catch { /* keep translation defaults */ }
  const brandName = headerContent?.[lang]?.brandName || t.brand.name;
  const brandTagline = headerContent?.[lang]?.brandTagline || t.brand.tagline;
  const navContent = headerContent?.[lang] || {};
  const { user, isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const pathname = usePathname();

  const links = [
    { href: "/", label: navContent.navHome || t.nav.home },
    { href: "/shop", label: navContent.navShop || t.nav.shop },
    { href: "/brand/motorola", label: navContent.navBrands || t.nav.brands, matchPrefix: "/brand" },
    { href: "/blog", label: navContent.navBlog || t.nav.blog, matchPrefix: "/blog" },
    { href: "/about", label: navContent.navAbout || t.nav.about },
    { href: "/contact", label: navContent.navContact || t.nav.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) {
      getLenis()?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      getLenis()?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const openMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };

  const scheduleCloseMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  };

  const isActive = (href: string, matchPrefix?: string) => {
    if (href === "/") return pathname === "/";
    if (matchPrefix) return pathname.startsWith(matchPrefix);
    return pathname === href || pathname.startsWith(href + "/");
  };

  const accountLabel = isAuthenticated
    ? user?.firstName
      ? `${user.firstName}`
      : user?.userName
    : null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 md:px-6">
      <div
        className={`${pathname === "/" && !scrolled && !open ? "on-media" : ""} relative z-[2] mx-auto flex items-center justify-between gap-3 rounded-full px-4 transition-all duration-700 ease-[var(--ease-expo)] md:px-6 ${
          scrolled && !open
            ? "mt-2.5 max-w-6xl border border-[var(--border-strong)] bg-[var(--nav-scrolled-bg)] py-2 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
            : "mt-3.5 max-w-7xl border border-transparent bg-transparent py-3 md:mt-5"
        }`}
      >
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 shrink-0"
          aria-label={navContent.brandFull || t.brand.full}
        >
          <LogoMark
            size={scrolled ? 32 : 38}
            className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-black tracking-tight text-[var(--fg)] sm:text-lg">
              {brandName}
            </span>
            <span
              className={`font-latin text-[9px] font-bold uppercase tracking-[0.24em] text-[var(--accent)] transition-all ${
                scrolled ? "hidden" : "hidden sm:block"
              }`}
            >
              {brandTagline || t.brand.latin} · RF ATELIER
            </span>
          </span>
        </Link>

        {/* Desktop Nav with Categories Mega-Menu */}
        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          <Link
            href="/"
            className={`group relative rounded-full px-3.5 py-2 text-xs font-bold transition-colors xl:text-sm ${
              isActive("/") ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            {isActive("/") && (
              <motion.span
                layoutId="alo-nav-pill"
                className="absolute inset-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)]"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10">{t.nav.home}</span>
          </Link>

          {/* Categories Mega Menu Trigger */}
          <div
            className="relative"
            onMouseEnter={openMega}
            onMouseLeave={scheduleCloseMega}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              aria-expanded={megaOpen}
              className={`group relative inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold transition-colors xl:text-sm ${
                pathname.startsWith("/category/") || megaOpen
                  ? "text-[var(--fg)]"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              {pathname.startsWith("/category/") && (
                <motion.span
                  layoutId="alo-nav-pill"
                  className="absolute inset-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10">{navContent.navCategories || t.nav.categories}</span>
              <ChevronDown
                className={`relative z-10 size-3.5 transition-transform duration-300 ${
                  megaOpen ? "rotate-180 text-[var(--accent)]" : ""
                }`}
              />
            </button>
          </div>

          {links.slice(1).map((l) => {
            const active = isActive(l.href, l.matchPrefix);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`group relative rounded-full px-3.5 py-2 text-xs font-bold transition-colors xl:text-sm ${
                  active ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="alo-nav-pill"
                    className="absolute inset-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{l.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t.nav.searchShort}
            className="glass grid size-9 place-items-center rounded-full text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:size-10"
          >
            <Search className="size-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.nav.themeLight : t.nav.themeDark}
            className="glass grid size-9 place-items-center rounded-full text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:size-10"
          >
            {theme === "dark" ? (
              <Sun className="size-4 text-amber-400" />
            ) : (
              <Moon className="size-4 text-slate-700" />
            )}
          </button>

          <div
            role="group"
            aria-label="Language"
            className="glass hidden items-center rounded-full p-1 sm:flex"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`relative rounded-full px-2.5 py-1 font-latin text-[11px] font-extrabold transition ${
                  lang === opt.id
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "text-[var(--muted)] hover:text-[var(--fg)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Link
            href="/account"
            aria-label={t.nav.account}
            className="glass relative hidden h-10 items-center gap-2 rounded-full px-3 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--accent)] sm:inline-flex"
          >
            <User className={`size-4 ${isAuthenticated ? "text-[var(--accent-2)]" : ""}`} />
            {accountLabel && (
              <span className="max-w-[84px] truncate text-[11px]">{accountLabel}</span>
            )}
            {wishlist.length > 0 && (
              <span className="absolute -end-1 -top-1 grid size-4 place-items-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={t.nav.cart}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] px-3.5 text-xs font-extrabold text-[var(--accent-fg)] shadow-md transition hover:opacity-95 sm:h-10 sm:px-4"
          >
            <ShoppingBag className="size-4" />
            <span className="font-mono">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t.nav.close : t.nav.menu}
            className="glass relative z-[3] flex size-9 items-center justify-center rounded-full lg:hidden sm:size-10"
          >
            <span className="relative block h-3.5 w-4">
              <span
                className={`absolute inset-x-0 h-0.5 rounded bg-[var(--fg)] transition-all duration-500 ${
                  open ? "top-1.5 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute inset-x-0 top-1.5 h-0.5 rounded bg-[var(--fg)] transition-all duration-300 ${
                  open ? "scale-x-0 opacity-0" : ""
                }`}
              />
              <span
                className={`absolute inset-x-0 h-0.5 rounded bg-[var(--fg)] transition-all duration-500 ${
                  open ? "top-1.5 -rotate-45" : "top-3"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Desktop Mega-Menu Panel */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            key="mega-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EASE }}
            onMouseEnter={openMega}
            onMouseLeave={scheduleCloseMega}
            className="mx-auto mt-2 hidden max-w-6xl rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)]/95 p-6 shadow-2xl backdrop-blur-2xl lg:block"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--muted)]">
                <Radio className="size-4 text-[var(--accent)]" />
                <span>{t.nav.megaMenuHint}</span>
              </div>
              <Link
                href="/shop"
                onClick={() => setMegaOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--accent)] hover:underline"
              >
                <span>{t.nav.viewAllCategories}</span>
                <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {CATEGORIES.map((c) => {
                const count = PRODUCTS.filter((p) => p.categorySlug === c.slug).length;
                return (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setMegaOpen(false)}
                    className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-3.5 transition hover:border-[var(--accent)] hover:bg-[var(--surface-hover)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                        {c.freqLabel}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">
                        {fmt(count)}
                      </span>
                    </div>
                    <div className="mt-2 text-xs font-extrabold text-[var(--fg)] group-hover:text-[var(--accent)]">
                      {pick(c.nameFa, c.nameEn, c.nameAr)}
                    </div>
                    <div className="mt-1 line-clamp-1 text-[11px] text-[var(--muted)]">
                      {pick(c.descFa, c.descEn, c.descAr)}
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {t.nav.featuredBrands}
              </span>
              <div className="flex flex-wrap gap-2">
                {BRANDS.map((b) => (
                  <Link
                    key={b.slug}
                    href={`/brand/${b.slug}`}
                    onClick={() => setMegaOpen(false)}
                    className="font-latin rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[11px] font-extrabold text-[var(--fg)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ clipPath: "circle(0% at 90% 6%)" }}
            animate={{ clipPath: "circle(150% at 90% 6%)" }}
            exit={{ clipPath: "circle(0% at 90% 6%)" }}
            transition={{ duration: 0.75, ease: EASE_IO }}
            className="fixed inset-0 z-[1] flex flex-col justify-between overflow-y-auto bg-[var(--bg)]/95 px-7 pb-10 pt-24 backdrop-blur-2xl lg:hidden"
          >
            <div>
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                {links.map((l, i) => {
                  const active = isActive(l.href, l.matchPrefix);
                  return (
                    <motion.div
                      key={l.href}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * 0.05, duration: 0.55, ease: EASE }}
                    >
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        className={`flex items-baseline justify-between border-b border-[var(--border)] py-3.5 text-2xl font-black transition-colors ${
                          active ? "text-gradient" : "text-[var(--fg)]"
                        }`}
                      >
                        <span>{l.label}</span>
                        <span className="font-mono text-xs text-[var(--muted)]">
                          0{i + 1}
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Mobile Quick Categories */}
              <div className="mt-6">
                <div className="mb-2.5 text-xs font-bold text-[var(--muted)]">
                  {navContent.navCategories || t.nav.categories}
                </div>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      onClick={() => setOpen(false)}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--fg)]"
                    >
                      {pick(c.nameFa, c.nameEn, c.nameAr)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLang(opt.id)}
                      className={`rounded-full px-3.5 py-2 font-latin text-xs font-extrabold ${
                        lang === opt.id
                          ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "glass text-[var(--fg)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <Link
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--fg)]"
                >
                  <Heart className="size-4 text-rose-400" />
                  <span>{accountLabel || t.nav.account}</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
