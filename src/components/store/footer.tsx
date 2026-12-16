import Link from "next/link";
import { Mail, MapPin, Phone, Clock, ArrowUpRight } from "lucide-react";
import { FacebookIcon as Facebook, InstagramIcon as Instagram, TikTokIcon as TikTok } from "@/components/icons";
import { AtelierIconButton } from "@/components/ui/icon-button";
import type { Dict, Lang } from "@/lib/i18n";
import type { StoreSettings } from "@/lib/settings";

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
  return (
    <footer className="relative z-10 mt-24 border-t border-brass/30 bg-ink text-cream/75 md:mt-32">
      <div className="container-x grid grid-cols-2 gap-x-8 gap-y-12 py-16 md:py-20 lg:grid-cols-[1.45fr_1fr_1fr_1.25fr]">
        <div className="col-span-2 lg:col-span-1">
          <p
            className="font-display text-3xl font-semibold tracking-tight text-cream"
            style={{ fontFamily: "var(--font-serif), serif" }}
            dir="ltr"
          >
            {s.storeName}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">{dict.footerAbout}</p>
          <div className="mt-6 flex gap-2">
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
        </div>

        <div>
          <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-brass">{dict.shopLinks}</p>
          <ul className="space-y-3 text-sm">
            {categories.slice(0, 7).map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/boutique?cat=${c.slug}`}
                  className="group/flink inline-flex items-center gap-1.5 text-cream/75 transition-colors duration-250 hover:text-cream"
                >
                  <span className="link-underline">{lang === "ar" && c.nameAr ? c.nameAr : c.name}</span>
                  <ArrowUpRight className="size-3.5 text-brass opacity-0 transition-all duration-250 -translate-x-1 group-hover/flink:translate-x-0 group-hover/flink:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-brass">{dict.help}</p>
          <ul className="space-y-3 text-sm">
            {[
              { href: "/suivi", label: dict.track },
              { href: "/contact", label: dict.contact },
              { href: "/a-propos", label: dict.about },
              { href: "/favoris", label: dict.wishlist },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group/flink inline-flex items-center gap-1.5 text-cream/75 transition-colors duration-250 hover:text-cream"
                >
                  <span className="link-underline">{item.label}</span>
                  <ArrowUpRight className="size-3.5 text-brass opacity-0 transition-all duration-250 -translate-x-1 group-hover/flink:translate-x-0 group-hover/flink:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-brass">{dict.contact}</p>
          <ul className="space-y-3.5 text-sm">
            {s.address && (
              <li className="flex gap-3 text-cream/80">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brass" />
                <span>
                  {s.address}
                  {s.city ? `, ${s.city}` : ""}
                </span>
              </li>
            )}
            {s.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-brass" />
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} dir="ltr" className="link-underline hover:text-white">
                  {s.phone}
                </a>
              </li>
            )}
            {s.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-brass" />
                <a href={`mailto:${s.email}`} className="link-underline hover:text-white">
                  {s.email}
                </a>
              </li>
            )}
            {s.openingHours && (
              <li className="flex gap-3 text-cream/80">
                <Clock className="mt-0.5 size-4 shrink-0 text-brass" />
                <span>{s.openingHours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-cream/55 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {s.storeName}. {dict.rights}
          </p>
          <p>
            {dict.cod} · {dict.benefitDelivery}
          </p>
        </div>
      </div>
    </footer>
  );
}
