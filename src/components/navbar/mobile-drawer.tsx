"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Languages, Phone, X } from "lucide-react";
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
        className={`absolute inset-0 bg-ink/55 backdrop-blur-[3px] ${
          exiting ? "animate-fade-out" : "animate-fade-in"
        }`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={dict.menu}
        className={`absolute inset-y-0 start-0 flex w-[88%] max-w-sm flex-col border-e border-ink/12 bg-paper shadow-2xl ${slideAnim}`}
      >
        <div className="flex h-15 items-center justify-between border-b border-ink/10 px-5">
          <span
            className="font-display text-2xl font-semibold tracking-tight text-ink"
            style={{ fontFamily: "var(--font-serif), serif" }}
            dir="ltr"
          >
            {storeName}
          </span>
          <AtelierIconButton ariaLabel={dict.close} onClick={onClose} tone="light">
            <X className="size-4" />
          </AtelierIconButton>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-5">
          <div className="divide-y divide-ink/8 border-y border-ink/8">
            {links.map((l, idx) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={onClose}
                className="group flex items-center justify-between py-3.5 transition-colors duration-250 hover:text-clay"
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] tabular-nums text-stone">
                    {formatEditorialIndex(idx)}
                  </span>
                  <span className="font-display text-2xl font-medium">{l.label}</span>
                </span>
                <Arrow className="size-4 text-stone transition-transform duration-250 group-hover:translate-x-1 group-hover:text-clay rtl:group-hover:-translate-x-1" />
              </Link>
            ))}
          </div>

          <p className="mt-7 mb-3 text-xs font-semibold tracking-[0.14em] text-clay">
            {dict.categories}
          </p>
          <div className="grid grid-cols-2 gap-px border border-ink/10 bg-ink/10">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/boutique?cat=${c.slug}`}
                onClick={onClose}
                className="bg-cream/65 px-3 py-2.5 text-[13px] font-medium text-ink transition-colors duration-200 hover:bg-ink hover:text-cream"
              >
                {catName(c)}
              </Link>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-4 border-t border-ink/8 pt-4 text-sm text-ink-soft">
            <Link href="/suivi" onClick={onClose} className="link-underline hover:text-ink">
              {dict.track}
            </Link>
            <span aria-hidden="true" className="text-ink/20">/</span>
            <Link href="/favoris" onClick={onClose} className="link-underline hover:text-ink">
              {dict.wishlist}
            </Link>
          </div>
        </nav>

        <div className="space-y-3 border-t border-ink/10 bg-cream/60 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <AtelierButton
            onClick={onToggleLang}
            variant="outline"
            size="sm"
            fullWidth
            icon={<Languages className="size-4" />}
          >
            {dict.language}
          </AtelierButton>

          <div className="flex justify-center gap-5 pt-1 text-xs font-medium text-ink-soft">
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
                className="inline-flex items-center gap-1.5 transition-colors hover:text-clay"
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
