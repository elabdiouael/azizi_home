import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { FacebookIcon as Facebook, InstagramIcon as Instagram, TikTokIcon as TikTok } from "@/components/icons";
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
    <footer className="relative mt-24 overflow-hidden rounded-t-[2rem] bg-ink text-cream/75 md:mt-32 md:rounded-t-[3rem]">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-12 pb-12 pt-16 md:pt-20 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="col-span-2 lg:col-span-1">
          <p className="font-display text-3xl font-semibold text-cream" dir="ltr">{s.storeName}</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{dict.footerAbout}</p>
          <div className="mt-6 flex gap-2">
            {s.instagram && (
              <a href={s.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid size-10 place-items-center rounded-full border border-cream/15 transition hover:border-clay hover:bg-clay hover:text-white">
                <Instagram className="size-4" />
              </a>
            )}
            {s.facebook && (
              <a href={s.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid size-10 place-items-center rounded-full border border-cream/15 transition hover:border-clay hover:bg-clay hover:text-white">
                <Facebook className="size-4" />
              </a>
            )}
            {s.tiktok && (
              <a href={s.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" className="grid size-10 place-items-center rounded-full border border-cream/15 transition hover:border-clay hover:bg-clay hover:text-white">
                <TikTok className="size-4" />
              </a>
            )}
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-cream">{dict.shopLinks}</p>
          <ul className="space-y-2.5 text-sm">
            {categories.slice(0, 7).map((c) => (
              <li key={c.slug}>
                <Link href={`/boutique?cat=${c.slug}`} className="link-underline hover:text-white">
                  {lang === "ar" && c.nameAr ? c.nameAr : c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-cream">{dict.help}</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/suivi" className="link-underline hover:text-white">{dict.track}</Link></li>
            <li><Link href="/contact" className="link-underline hover:text-white">{dict.contact}</Link></li>
            <li><Link href="/a-propos" className="link-underline hover:text-white">{dict.about}</Link></li>
            <li><Link href="/favoris" className="link-underline hover:text-white">{dict.wishlist}</Link></li>
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-cream">{dict.contact}</p>
          <ul className="space-y-3 text-sm">
            {s.address && (
              <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-brass" /> {s.address}{s.city ? `, ${s.city}` : ""}</li>
            )}
            {s.phone && (
              <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-brass" /> <a href={`tel:${s.phone.replace(/\s/g, "")}`} dir="ltr" className="hover:text-white">{s.phone}</a></li>
            )}
            {s.email && (
              <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-brass" /> <a href={`mailto:${s.email}`} className="hover:text-white">{s.email}</a></li>
            )}
            {s.openingHours && (
              <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-brass" /> {s.openingHours}</li>
            )}
          </ul>
        </div>
      </div>
      <div aria-hidden className="container-x select-none overflow-hidden">
        <p className="translate-y-[18%] whitespace-nowrap text-center font-display text-[19vw] font-medium leading-[0.8] tracking-tight text-cream/[0.06] xl:text-[15rem]" dir="ltr">
          {s.storeName}
        </p>
      </div>
      <div className="relative border-t border-cream/10 bg-ink">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {s.storeName}. {dict.rights}</p>
          <p>{dict.cod} · {dict.benefitDelivery}</p>
        </div>
      </div>
    </footer>
  );
}
