"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, Heart, Phone, Truck, X } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { KhatamGlyph } from "@/components/landing/zellige";
import type { Dict, Lang } from "@/lib/i18n";
import type { NavCategory } from "./categories-menu";
import { KhatamSeal } from "./brand-mark";
import { LangSwitch } from "./navbar-actions";
import { NavSilk } from "./nav-silk";

/**
 * Full-screen menu that opens as a circle growing out of the menu button, over the
 * same live engraved-silk surface as the bar. Links rise in one after another.
 */
export function MobileDrawer({
  storeName,
  links,
  categories,
  instagram,
  phone,
  dict,
  lang,
  pendingLang,
  exiting,
  onClose,
  onToggleLang,
}: {
  storeName: string;
  links: { href: string; label: string }[];
  categories: NavCategory[];
  instagram: string;
  phone: string;
  dict: Dict;
  lang: Lang;
  pendingLang: boolean;
  exiting: boolean;
  onClose: () => void;
  onToggleLang: () => void;
}) {
  const pathname = usePathname();
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);
  const parts = storeName.trim().split(/\s+/);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.menu}
      className={`menu-portal fixed inset-0 z-50 flex flex-col overflow-hidden bg-navy-deep text-cream lg:hidden ${
        exiting ? "menu-portal-out" : "menu-portal-in"
      }`}
    >
      <NavSilk density={11} />
      <div aria-hidden="true" className="hero-rosette pointer-events-none absolute opacity-60" />

      <div className="relative flex items-center justify-between px-5 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
        <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
          <KhatamSeal className="size-10" />
          <span dir="ltr" className="font-display text-[23px] font-semibold">
            {parts[0]} {parts.length > 1 && <span className="hero-gold-text">{parts.slice(1).join(" ")}</span>}
          </span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label={dict.close}
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold-light transition-transform duration-300 active:scale-90"
        >
          <X className="size-5" />
        </button>
      </div>

      <nav className="relative flex-1 overflow-y-auto px-5 pb-6 pt-4">
        <ul className="space-y-1">
          {links.map((l, i) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <li key={l.href} className="menu-rise overflow-hidden" style={{ animationDelay: `${120 + i * 60}ms` }}>
                <Link
                  href={l.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className="group/ml flex items-center gap-4 border-b border-cream/10 py-3.5"
                >
                  <KhatamGlyph
                    className={`size-3.5 shrink-0 transition-transform duration-500 group-active/ml:rotate-45 ${active ? "text-gold" : "text-cream/25"}`}
                  />
                  <span
                    className={`font-display text-[2.35rem] font-semibold leading-none ${active ? "hero-gold-text" : "text-cream"}`}
                  >
                    {l.label}
                  </span>
                  <Arrow className="ms-auto size-5 text-gold/70" />
                </Link>
              </li>
            );
          })}
        </ul>

        {categories.length > 0 && (
          <div className="menu-rise mt-7" style={{ animationDelay: `${140 + links.length * 60}ms` }}>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.24em] text-gold rtl:tracking-normal rtl:text-[13px]">
              {dict.categories}
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/boutique?cat=${c.slug}`}
                  onClick={onClose}
                  className="rounded-full border border-cream/15 bg-cream/[0.05] px-4 py-2 text-[14px] font-semibold text-cream/85 transition-colors active:border-gold active:text-gold-light"
                >
                  {catName(c)}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="menu-rise mt-6 grid grid-cols-2 gap-2" style={{ animationDelay: `${200 + links.length * 60}ms` }}>
          <Link
            href="/suivi"
            onClick={onClose}
            className="flex items-center gap-2 rounded-2xl border border-cream/12 bg-cream/[0.05] px-3.5 py-3 text-[13px] font-semibold"
          >
            <Truck className="size-4 text-gold" />
            <span className="truncate">{dict.track}</span>
          </Link>
          <Link
            href="/favoris"
            onClick={onClose}
            className="flex items-center gap-2 rounded-2xl border border-cream/12 bg-cream/[0.05] px-3.5 py-3 text-[13px] font-semibold"
          >
            <Heart className="size-4 text-gold" />
            <span className="truncate">{dict.wishlist}</span>
          </Link>
        </div>
      </nav>

      <div className="relative flex items-center justify-between gap-3 border-t border-cream/10 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
        <LangSwitch lang={lang} pending={pendingLang} onToggle={onToggleLang} />
        <div className="flex items-center gap-4 text-[13px] font-medium text-cream/75">
          {instagram && (
            <a href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-gold-light">
              <Instagram className="size-5" />
            </a>
          )}
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, "")}`} dir="ltr" className="inline-flex items-center gap-1.5 tabular-nums hover:text-gold-light">
              <Phone className="size-4 text-gold" /> {phone}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
