"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, Heart, Languages, Phone, Truck, X } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { AtelierButton } from "@/components/ui/button";
import { AtelierIconButton } from "@/components/ui/icon-button";
import { formatEditorialIndex } from "@/lib/ui-variants";
import type { Dict, Lang } from "@/lib/i18n";
import type { NavCategory } from "./categories-menu";

export function MobileDrawer({
  storeName,
  links,
  categories,
  instagram,
  phone,
  dict,
  lang,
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
  exiting: boolean;
  onClose: () => void;
  onToggleLang: () => void;
}) {
  const pathname = usePathname();
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);
  const slideAnim = rtl
    ? exiting
      ? "animate-slide-out"
      : "animate-slide-in"
    : exiting
      ? "animate-slide-out-rtl"
      : "animate-slide-in-rtl";

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className={`absolute inset-0 bg-ink/60 backdrop-blur-sm ${
          exiting ? "animate-fade-out" : "animate-fade-in"
        }`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={dict.menu}
        className={`absolute inset-y-0 start-0 flex w-[90%] max-w-[380px] flex-col overflow-hidden rounded-e-[30px] border-e border-brass/30 bg-paper/97 shadow-[0_32px_80px_rgba(23,27,61,0.48)] backdrop-blur-2xl ${slideAnim}`}
      >
        {/* Obsidian & Brass Architectural Drawer Crown */}
        <div className="relative flex items-center justify-between border-b border-brass/25 bg-ink px-5 py-4 text-cream">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-full border border-brass/45 bg-cream/8">
              <svg viewBox="0 0 32 32" className="size-5 text-brass" fill="none">
                <path
                  d="M8.5 24.5V15.2C8.5 10.7 11.85 7.2 16 7.2C20.15 7.2 23.5 10.7 23.5 15.2V24.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="16" cy="16.4" r="1.5" fill="currentColor" />
              </svg>
            </span>
            <div dir="ltr">
              <p
                className="font-display text-2xl font-semibold leading-none tracking-tight text-cream"
                style={{ fontFamily: "var(--font-serif), serif" }}
              >
                {storeName}
              </p>
              <p className="mt-1 font-mono text-[9px] tracking-[0.22em] text-brass uppercase">
                ATELIER · MAROC
              </p>
            </div>
          </div>
          <AtelierIconButton ariaLabel={dict.close} onClick={onClose} tone="outline" className="size-9">
            <X className="size-4" />
          </AtelierIconButton>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-5">
          {/* Primary Numbered Editorial Links */}
          <div className="space-y-1.5">
            {links.map((l, idx) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={onClose}
                  className={`group/mlink flex items-center justify-between rounded-2xl border px-4 py-3 transition-all duration-250 ${
                    active
                      ? "border-ink bg-ink text-cream shadow-md"
                      : "border-ink/8 bg-cream/55 text-ink hover:border-ink hover:bg-ink hover:text-cream"
                  }`}
                >
                  <span className="flex items-baseline gap-3">
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums ${
                        active ? "text-brass" : "text-stone group-hover/mlink:text-brass"
                      }`}
                    >
                      {formatEditorialIndex(idx)}
                    </span>
                    <span className="font-display text-[1.45rem] font-medium leading-none">
                      {l.label}
                    </span>
                  </span>
                  <Arrow
                    className={`size-4 transition-transform duration-250 group-hover/mlink:translate-x-1 rtl:group-hover/mlink:-translate-x-1 ${
                      active ? "text-brass" : "text-stone group-hover/mlink:text-brass"
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* Sculpted Room / Category Matrix */}
          {categories.length > 0 && (
            <>
              <div className="mt-6 mb-3 flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-clay uppercase">
                  {dict.categories}
                </p>
                <Link
                  href="/boutique"
                  onClick={onClose}
                  className="text-xs font-semibold text-stone transition-colors hover:text-clay"
                >
                  {dict.viewAll}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c, idx) => (
                  <Link
                    key={c.slug}
                    href={`/boutique?cat=${c.slug}`}
                    onClick={onClose}
                    className="group/mcat flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-paper px-3 py-2.5 text-[13px] font-medium text-ink shadow-[0_6px_16px_-12px_rgba(23,27,61,0.18)] transition-all duration-250 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-cream"
                  >
                    <span className="truncate">{catName(c)}</span>
                    <span className="font-mono text-[10px] text-stone transition-colors group-hover/mcat:text-brass">
                      {formatEditorialIndex(idx)}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}

          {/* Quick Utility Pair */}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              href="/suivi"
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl border border-ink/10 bg-cream/65 px-3 py-2.5 text-xs font-semibold text-ink transition-all duration-250 hover:border-ink hover:bg-ink hover:text-cream"
            >
              <Truck className="size-3.5 text-clay" />
              <span className="truncate">{dict.track}</span>
            </Link>
            <Link
              href="/favoris"
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl border border-ink/10 bg-cream/65 px-3 py-2.5 text-xs font-semibold text-ink transition-all duration-250 hover:border-ink hover:bg-ink hover:text-cream"
            >
              <Heart className="size-3.5 text-clay" />
              <span className="truncate">{dict.wishlist}</span>
            </Link>
          </div>
        </nav>

        {/* Bottom Bilingual & Concierge Dock */}
        <div className="space-y-3 border-t border-ink/10 bg-cream/75 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <AtelierButton
            onClick={onToggleLang}
            variant="primary"
            size="sm"
            fullWidth
            icon={<Languages className="size-4" />}
          >
            {dict.language}
          </AtelierButton>

          <div className="flex flex-wrap items-center justify-center gap-5 pt-1 text-xs font-medium text-ink-soft">
            {instagram && (
              <a
                href={instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-clay"
              >
                <Instagram className="size-3.5" /> Instagram
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-clay"
                dir="ltr"
              >
                <Phone className="size-3.5" /> {phone}
              </a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
