import type { LucideIcon } from "lucide-react";
import { KhatamGlyph } from "@/components/landing/zellige";
import { LuxeTilt } from "./luxe-tilt";

/** Carte Promesse: ivory glass, gold icon tile, engraved serif title. */
export function PromiseCard({ icon: Icon, title, sub }: { icon: LucideIcon; title: string; sub: string }) {
  return (
    <LuxeTilt as="li" className="h-full">
      <div className="luxe-surface luxe-rim group/promise relative flex h-full items-start gap-4 overflow-hidden rounded-[26px] bg-paper/85 p-5 shadow-[0_22px_44px_-30px_rgba(15,33,64,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md md:p-6">
        <span className="luxe-glare" />
        <KhatamGlyph className="pointer-events-none absolute -bottom-8 -end-8 size-28 text-gold/[0.09] transition-transform duration-1000 ease-[var(--ease-soft)] group-hover/promise:rotate-45" />
        <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-[#fbf1d6] to-[#f1e1b6] shadow-[inset_0_0_0_1px_rgba(212,175,90,0.45),0_10px_20px_-12px_rgba(166,124,46,0.7)]">
          <Icon aria-hidden="true" className="size-6 text-gold-deep transition-transform duration-500 group-hover/promise:scale-110" strokeWidth={1.7} />
        </span>
        <div className="relative min-w-0">
          <p className="font-display text-[19px] font-bold leading-[1.15] text-ink md:text-[21px]">{title}</p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{sub}</p>
        </div>
      </div>
    </LuxeTilt>
  );
}
