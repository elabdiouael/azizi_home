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
      <div className="group/social relative isolate flex flex-col items-center overflow-hidden border border-ink/12 bg-paper px-6 py-16 text-center transition-colors duration-500 hover:border-ink/35 md:py-22">
        {/* Expanding architectural rings on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-full -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brass/25 transition-transform duration-700 ease-[var(--ease-soft)] group-hover/social:scale-105 group-hover/social:border-clay/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-full -z-10 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brass/20 transition-transform duration-700 ease-[var(--ease-soft)] group-hover/social:scale-110 group-hover/social:border-clay/30"
        />

        {/* Icon tile that morphs from obsidian to clay on hover */}
        <div className="grid size-14 place-items-center border border-ink bg-ink text-cream transition-all duration-400 ease-[var(--ease-soft)] group-hover/social:-translate-y-1 group-hover/social:border-clay group-hover/social:bg-clay">
          <Instagram className="size-6" />
        </div>

        <h2 className="mt-7 text-balance font-display text-[2.4rem] font-medium leading-[1.02] tracking-[-0.015em] text-ink md:text-6xl">
          {title}
        </h2>

        <p className="mt-3.5 max-w-md text-[15px] leading-relaxed text-ink-soft">{subtitle}</p>

        <div className="mt-8">
          <AtelierButton href={instagramUrl} external variant="primary" size="md" arrow rtl={rtl} dir="ltr">
            {handle}
          </AtelierButton>
        </div>
      </div>
    </section>
  );
}
