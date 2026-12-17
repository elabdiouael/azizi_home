import Link from "next/link";
import { ArrowUpRight, Box, Clock, Mail, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import {
  FacebookIcon as Facebook,
  InstagramIcon as Instagram,
  TikTokIcon as TikTok,
  WhatsAppIcon,
} from "@/components/icons";
import { AtelierButton } from "@/components/ui/button";
import { AtelierIconButton } from "@/components/ui/icon-button";
import { formatEditorialIndex } from "@/lib/ui-variants";
import { whatsappLink, type StoreSettings } from "@/lib/settings";
import type { Dict, Lang } from "@/lib/i18n";
import { BackToTopButton } from "./back-to-top-button";

export function Footer({
  settings: s,
  dict,
  lang,
  categories,
}: {
  settings: StoreSettings;
  dict: Dict;
  lang: Lang;
  categories: { slug: string; name: string; nameAr: string | null }[];
}) {
  const rtl = lang === "ar";
  const crownEyebrow = rtl ? "00 / المعرض الخاص · المغرب" : "00 / ATELIER PRIVÉ · MAROC";
  const crownHeadline = rtl
    ? "امنح كل ركن في بيتك روحاً معمارية استثنائية."
    : "Donnez une âme architecturale à chaque pièce.";
  const topLabel = rtl ? "العودة للأعلى" : "Haut de page";

  return (
    <footer className="relative z-10 px-2.5 pb-4 pt-20 sm:px-4 md:pb-6 md:pt-28">
      <div className="relative mx-auto max-w-[1380px] overflow-hidden rounded-[30px] border border-brass/30 bg-ink text-cream/80 shadow-[0_36px_90px_-28px_rgba(20,18,16,0.68)] md:rounded-[40px]">
        {/* Ambient Marrakech brass dome glow + delicate architectural horseshoe-arch linework */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_42%_at_50%_0%,rgba(184,146,90,0.16),transparent_72%)]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 600 320"
          fill="none"
          className="pointer-events-none absolute -end-20 top-0 h-[340px] w-[520px] text-brass/[0.08]"
        >
          <path
            d="M120 320V148C120 77.3 173.7 20 240 20C306.3 20 360 77.3 360 148V320"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M158 320V152C158 102.3 194.7 62 240 62C285.3 62 322 102.3 322 152V320"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M320 320V176C320 120.8 360.3 76 410 76C459.7 76 500 120.8 500 176V320"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        </svg>

        {/* Top champagne-brass specular filament */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-brass/65 to-transparent"
        />

        {/* ZONE 1: Private Showroom & Concierge Spatial Crown */}
        <div className="relative border-b border-cream/10 px-5 py-10 sm:px-8 md:px-12 md:py-14">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-3.5 flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-brass rtl:tracking-normal">
                <span aria-hidden="true" className="h-px w-8 bg-brass/70" />
                <span>{crownEyebrow}</span>
              </div>
              <h2 className="text-balance font-display text-[2rem] font-medium leading-[1.04] tracking-[-0.02em] text-cream sm:text-4xl md:text-[3.1rem]">
                {crownHeadline}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <AtelierButton href="/boutique" variant="ivory" size="md" arrow rtl={rtl}>
                {dict.shopNow}
              </AtelierButton>

              {s.whatsapp ? (
                <AtelierButton
                  href={whatsappLink(s.whatsapp, `${s.storeName} — `)}
                  external
                  variant="whatsapp"
                  size="md"
                  icon={<WhatsAppIcon className="size-4" />}
                >
                  {dict.orderWhatsapp}
                </AtelierButton>
              ) : (
                <AtelierButton href="/contact" variant="clay" size="md" arrow rtl={rtl}>
                  {dict.contact}
                </AtelierButton>
              )}

              <BackToTopButton label={topLabel} />
            </div>
          </div>
        </div>

        {/* ZONE 2: 4-Column Architectural Directory Matrix */}
        <div className="relative grid grid-cols-1 gap-10 px-5 py-12 sm:grid-cols-2 sm:px-8 md:px-12 md:py-16 lg:grid-cols-[1.35fr_1fr_0.95fr_1.3fr] lg:gap-10">
          {/* Col 0: Brand Monogram & Social Atelier */}
          <div className="flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-brass/45 bg-cream/[0.06] text-brass">
                  <svg viewBox="0 0 32 32" className="size-5.5" fill="none">
                    <path
                      d="M8.5 24.5V15.2C8.5 10.7 11.85 7.2 16 7.2C20.15 7.2 23.5 10.7 23.5 15.2V24.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <circle cx="16" cy="16.4" r="1.5" fill="currentColor" />
                  </svg>
                </span>
                <p
                  className="font-display text-3xl font-semibold tracking-tight text-cream"
                  style={{ fontFamily: "var(--font-serif), serif" }}
                  dir="ltr"
                >
                  {s.storeName}
                </p>
              </div>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/68">
                {dict.footerAbout}
              </p>

              {/* Sculpted Atelier Trust Badges */}
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/12 bg-cream/[0.04] px-3 py-1 text-[11px] font-medium text-cream/85">
                  <Box className="size-3 text-brass" />
                  360° {dict.studio3d}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/12 bg-cream/[0.04] px-3 py-1 text-[11px] font-medium text-cream/85">
                  <ShieldCheck className="size-3 text-brass" />
                  {dict.benefitQuality}
                </span>
              </div>
            </div>

            {(s.instagram || s.facebook || s.tiktok) && (
              <div className="flex items-center gap-2">
                {s.instagram && (
                  <AtelierIconButton href={s.instagram} external ariaLabel="Instagram" tone="outline">
                    <Instagram className="size-4" />
                  </AtelierIconButton>
                )}
                {s.facebook && (
                  <AtelierIconButton href={s.facebook} external ariaLabel="Facebook" tone="outline">
                    <Facebook className="size-4" />
                  </AtelierIconButton>
                )}
                {s.tiktok && (
                  <AtelierIconButton href={s.tiktok} external ariaLabel="TikTok" tone="outline">
                    <TikTok className="size-4" />
                  </AtelierIconButton>
                )}
              </div>
            )}
          </div>

          {/* Col 1: Numbered Collections */}
          <div>
            <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-brass uppercase rtl:tracking-normal">
              <span className="font-mono">01</span>
              <span aria-hidden="true" className="h-px w-4 bg-brass/45" />
              <span>{dict.shopLinks}</span>
            </p>
            <ul className="space-y-2 text-sm">
              {categories.slice(0, 7).map((c, idx) => (
                <li key={c.slug}>
                  <Link
                    href={`/boutique?cat=${c.slug}`}
                    className="group/flink flex items-center justify-between rounded-xl px-2.5 py-1.5 text-cream/75 transition-all duration-250 hover:bg-cream/[0.06] hover:text-cream"
                  >
                    <span className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[10px] tabular-nums text-cream/35 transition-colors duration-250 group-hover/flink:text-brass">
                        {formatEditorialIndex(idx)}
                      </span>
                      <span>{lang === "ar" && c.nameAr ? c.nameAr : c.name}</span>
                    </span>
                    <ArrowUpRight className="size-3.5 text-brass opacity-0 transition-all duration-250 -translate-x-1 group-hover/flink:translate-x-0 group-hover/flink:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2: Client Navigation & Tracking */}
          <div>
            <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-brass uppercase rtl:tracking-normal">
              <span className="font-mono">02</span>
              <span aria-hidden="true" className="h-px w-4 bg-brass/45" />
              <span>{dict.help}</span>
            </p>
            <ul className="space-y-2 text-sm">
              {[
                { href: "/boutique", label: dict.shop },
                { href: "/suivi", label: dict.track },
                { href: "/favoris", label: dict.wishlist },
                { href: "/a-propos", label: dict.about },
                { href: "/contact", label: dict.contact },
              ].map((item, idx) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group/flink flex items-center justify-between rounded-xl px-2.5 py-1.5 text-cream/75 transition-all duration-250 hover:bg-cream/[0.06] hover:text-cream"
                  >
                    <span className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[10px] tabular-nums text-cream/35 transition-colors duration-250 group-hover/flink:text-brass">
                        {formatEditorialIndex(idx)}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <ArrowUpRight className="size-3.5 text-brass opacity-0 transition-all duration-250 -translate-x-1 group-hover/flink:translate-x-0 group-hover/flink:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Tactile Showroom Coordinates Deck */}
          <div>
            <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-brass uppercase rtl:tracking-normal">
              <span className="font-mono">03</span>
              <span aria-hidden="true" className="h-px w-4 bg-brass/45" />
              <span>{dict.contact}</span>
            </p>
            <ul className="space-y-2.5 text-sm">
              {s.address && (
                <li
                  data-interactive="true"
                  className="group/fcard flex items-start gap-3 rounded-2xl border border-cream/10 bg-cream/[0.035] px-3.5 py-2.5 text-cream/82 transition-all duration-250 hover:border-brass/45 hover:bg-cream/[0.07]"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brass" />
                  <span className="text-[13px] leading-snug">
                    {s.address}
                    {s.city ? `, ${s.city}` : ""}
                  </span>
                </li>
              )}

              {s.phone && (
                <li>
                  <a
                    href={`tel:${s.phone.replace(/\s/g, "")}`}
                    className="group/fcard flex items-center justify-between gap-3 rounded-2xl border border-cream/10 bg-cream/[0.035] px-3.5 py-2.5 text-[13px] text-cream/85 transition-all duration-250 hover:border-brass/50 hover:bg-cream/[0.08] hover:text-white"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Phone className="size-4 shrink-0 text-brass" />
                      <span dir="ltr" className="font-mono">
                        {s.phone}
                      </span>
                    </span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-brass opacity-60 transition-transform duration-250 group-hover/fcard:translate-x-0.5 group-hover/fcard:-translate-y-0.5 group-hover/fcard:opacity-100" />
                  </a>
                </li>
              )}

              {s.email && (
                <li>
                  <a
                    href={`mailto:${s.email}`}
                    className="group/fcard flex items-center justify-between gap-3 rounded-2xl border border-cream/10 bg-cream/[0.035] px-3.5 py-2.5 text-[13px] text-cream/85 transition-all duration-250 hover:border-brass/50 hover:bg-cream/[0.08] hover:text-white"
                  >
                    <span className="inline-flex min-w-0 items-center gap-3">
                      <Mail className="size-4 shrink-0 text-brass" />
                      <span dir="ltr" className="truncate">
                        {s.email}
                      </span>
                    </span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-brass opacity-60 transition-transform duration-250 group-hover/fcard:translate-x-0.5 group-hover/fcard:-translate-y-0.5 group-hover/fcard:opacity-100" />
                  </a>
                </li>
              )}

              {s.openingHours && (
                <li
                  data-interactive="true"
                  className="flex items-center gap-3 rounded-2xl border border-cream/10 bg-cream/[0.035] px-3.5 py-2.5 text-[13px] text-cream/78 transition-colors duration-250 hover:border-brass/40"
                >
                  <Clock className="size-4 shrink-0 text-brass" />
                  <span>{s.openingHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* ZONE 3: Monumental 2080 Horizon Wordmark & Colophon */}
        <div className="relative border-t border-cream/10 px-5 pt-6 pb-14 sm:px-8 sm:pb-6 md:px-12">
          <div
            aria-hidden="true"
            dir="ltr"
            data-interactive="true"
            className="overflow-hidden text-center font-display text-[clamp(2.5rem,10.2vw,8.8rem)] font-semibold leading-[0.86] tracking-[-0.03em] text-cream/[0.07] uppercase transition-colors duration-500 select-none hover:text-brass/[0.18]"
            style={{ fontFamily: "var(--font-serif), serif" }}
          >
            {s.storeName}
          </div>

          <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-cream/10 pt-5 text-xs text-cream/55 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {s.storeName}. {dict.rights}
            </p>
            <p className="inline-flex flex-wrap items-center justify-center gap-2 text-center">
              <span className="inline-flex items-center gap-1.5 text-cream/72">
                <Truck className="size-3.5 text-brass" />
                {dict.benefitDelivery}
              </span>
              <span aria-hidden="true" className="text-brass/50">·</span>
              <span className="text-cream/72">{dict.cod}</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
