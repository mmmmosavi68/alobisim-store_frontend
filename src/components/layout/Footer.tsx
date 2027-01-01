"use client";

import Link from "@/lib/router";
import { Mail, MapPin, Phone, Radio } from "lucide-react";
import LogoMark from "@/components/ui/LogoMark";
import { useLang } from "@/i18n/LanguageContext";
import { BRANDS, CATEGORIES } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function Footer() {
  const { t, pick, lang } = useLang();
  const { siteSettings, contactInfo } = useStore();
  let layoutContent: any = {};
  try { layoutContent = JSON.parse(siteSettings["SiteContent:HeaderFooter"] || "{}"); } catch { /* keep translation defaults */ }
  const localized = layoutContent?.[lang] ?? {};
  const brandName = localized.brandName || t.brand.name;
  const brandTagline = localized.brandTagline || t.brand.tagline;
  const footerDescription = localized.footerDescription || t.footer.desc;
  const footerRights = localized.footerRights || t.footer.rights;
  const footerNote = localized.footerNote || t.footer.complianceNote;
  const footerShopTitle = localized.footerShopTitle || t.footer.colShop;
  const footerBrandsTitle = localized.footerBrandsTitle || t.footer.colBrands;
  const footerCompanyTitle = localized.footerCompanyTitle || t.footer.colCompany;
  const address = contactInfo?.address || localized.address || t.brand.address;
  const phone = contactInfo?.phone || localized.phone || t.brand.phone;
  const mobile = contactInfo?.supportPhone || contactInfo?.whatsAppNumber || localized.mobile || t.brand.mobile;
  const email = contactInfo?.email || localized.email || t.brand.email;

  return (
    <footer className="relative mt-20 border-t border-[var(--border)] bg-[var(--surface)]">
      {/* Top RF Spectrum Hairline */}
      <div
        aria-hidden
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-[var(--accent)] to-[var(--accent-2)] opacity-75"
      />

      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <LogoMark size={40} glow />
              <div>
                <div className="text-xl font-black text-[var(--fg)]">
                  {brandName}
                </div>
                <div className="font-latin text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
                  {brandTagline}
                </div>
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[var(--muted)]">
              {footerDescription}
            </p>

            <div className="mt-6 space-y-2.5 text-xs text-[var(--muted)]">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-[var(--accent-2)]" />
                <span dir="ltr" className="font-mono">
                  {phone} · {mobile}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-[var(--accent)]" />
                <span dir="ltr" className="font-mono">
                  {email}
                </span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-extrabold text-[var(--fg)]">
              {footerShopTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[var(--muted)]">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="transition hover:text-[var(--accent)]"
                  >
                    {pick(cat.nameFa, cat.nameEn, cat.nameAr)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brands */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-extrabold text-[var(--fg)]">
              {footerBrandsTitle}
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-[var(--muted)]">
              {BRANDS.map((b) => (
                <li key={b.slug}>
                  <Link
                    href={`/brand/${b.slug}`}
                    className="font-latin font-semibold transition hover:text-[var(--accent)]"
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-extrabold text-[var(--fg)]">
              {footerCompanyTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[var(--muted)]">
              <li>
                <Link href="/shop" className="hover:text-[var(--accent)]">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[var(--accent)]">
                  {t.nav.blog}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--accent)]">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--accent)]">
                  {t.nav.contact}
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[var(--accent)]">
                  {t.nav.account}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-[11px] text-[var(--muted)]">
          <div className="flex items-center gap-2">
            <Radio className="size-3.5 text-[var(--accent-2)]" />
            <span>{footerRights}</span>
          </div>
          <p>{footerNote}</p>
        </div>
      </div>
    </footer>
  );
}
