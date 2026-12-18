import { InstagramIcon as Instagram } from "@/components/icons";
import { AtelierButton } from "./button";

export function SocialGalleryBanner({
  instagramUrl,
  title,
  subtitle,
  rtl,
}: {
  instagramUrl: string;
  title: string;
  subtitle: string;
  rtl: boolean;
}) {
  const handle = `@${instagramUrl.replace(/\/$/, "").split("/").pop()}`;

  return (
    <section className="container-x pt-20 md:pt-28">
      <div
        data-interactive="true"
        className="navy-hero group/social relative isolate flex flex-col items-center overflow-hidden rounded-[32px] px-6 py-14 text-center text-cream shadow-[0_40px_80px_-40px_rgba(6,14,30,0.8)] md:py-22"
      >
        {/* Expanding architectural rings on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-full -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/30 transition-transform duration-700 ease-[var(--ease-soft)] group-hover/social:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-full -z-10 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20 transition-transform duration-700 ease-[var(--ease-soft)] group-hover/social:scale-110"
        />

        {/* Icon orb that morphs from obsidian to clay on hover */}
        <div className="grid size-16 place-items-center rounded-full bg-gradient-to-b from-gold-light to-gold text-navy-deep shadow-[0_14px_30px_-10px_rgba(212,175,90,0.8)] transition-transform duration-500 ease-[var(--ease-soft)] group-hover/social:-translate-y-1 group-hover/social:rotate-[8deg]">
          <Instagram className="size-6" />
        </div>

        <h2 className="mt-7 text-balance font-display text-[2.4rem] font-bold leading-[1.02] tracking-[-0.015em] text-cream md:text-6xl">
          {title}
        </h2>

        <p className="mt-3.5 max-w-md text-[15px] leading-relaxed text-cream/70">{subtitle}</p>

        <div className="mt-8">
          <AtelierButton href={instagramUrl} external variant="ivory" size="md" arrow rtl={rtl} dir="ltr">
            {handle}
          </AtelierButton>
        </div>
      </div>
    </section>
  );
}
