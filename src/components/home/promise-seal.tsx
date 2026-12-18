import type { LucideIcon } from "lucide-react";
import { khatamPoints } from "@/components/landing/zellige";

type Promise = { icon: LucideIcon; title: string; sub: string };

/**
 * Le Sceau: the shop's four promises set around a turning gold seal,
 * the way a craftsman stamps a finished piece.
 */
export function PromiseSeal({ items, storeName, rtl }: { items: Promise[]; storeName: string; rtl: boolean }) {
  const start = items.slice(0, 2);
  const end = items.slice(2, 4);
  const ring = [storeName, ...items.slice(0, 2).map((i) => i.title)].join("  ✦  ") + "  ✦  ";

  return (
    <section className="container-x relative pt-20 md:pt-28">
      <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[1fr_auto_1fr]">
        <PromiseList items={start} alignEnd />
        <Seal ring={ring} initial={storeName.trim().charAt(0) || "A"} rtl={rtl} />
        <PromiseList items={end} />
      </div>
    </section>
  );
}

function PromiseList({ items, alignEnd = false }: { items: Promise[]; alignEnd?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-1 lg:gap-y-12">
      {items.map(({ icon: Icon, title, sub }) => (
        <li key={title} className={`group/p flex flex-col gap-3 ${alignEnd ? "lg:items-end lg:text-end" : ""}`}>
          <span className="relative grid size-12 place-items-center rounded-full border border-gold/50 bg-navy-deep/70 text-gold shadow-[0_0_0_7px_rgba(212,175,90,0.06)] transition-[box-shadow,transform] duration-500 ease-[var(--ease-soft)] group-hover/p:-translate-y-0.5 group-hover/p:shadow-[0_0_0_10px_rgba(212,175,90,0.1)] md:size-14">
            <Icon className="size-5 md:size-6" strokeWidth={1.6} />
          </span>
          <h3 className="font-display text-[1.12rem] font-semibold leading-snug text-cream md:text-[1.4rem]">{title}</h3>
          <p className="max-w-[32ch] text-[13.5px] leading-relaxed text-cream/58 md:text-[14.5px]">{sub}</p>
        </li>
      ))}
    </ul>
  );
}

function Seal({ ring, initial, rtl }: { ring: string; initial: string; rtl: boolean }) {
  const star = khatamPoints(150, 150, 66);
  const backStar = khatamPoints(150, 150, 80);
  return (
    <div className="relative order-first mx-auto w-[min(62vw,250px)] lg:order-none lg:w-[330px]">
      <div aria-hidden="true" className="absolute inset-[-18%] rounded-full bg-[radial-gradient(closest-side,rgba(212,175,90,0.22),transparent)]" />
      <svg viewBox="0 0 300 300" role="img" aria-label={ring.replaceAll("✦", "·")} className="relative block w-full">
        <defs>
          <linearGradient id="seal-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3e2b0" />
            <stop offset="0.5" stopColor="#d4af5a" />
            <stop offset="1" stopColor="#a67c2e" />
          </linearGradient>
          <path id="seal-ring-path" d="M150,150 m-122,0 a122,122 0 1,1 244,0 a122,122 0 1,1 -244,0" />
        </defs>

        <circle cx="150" cy="150" r="147" fill="#0b1a33" stroke="url(#seal-gold)" strokeWidth="1.5" />
        <circle cx="150" cy="150" r="139" fill="none" stroke="#d4af5a" strokeOpacity="0.35" strokeWidth="0.8" />

        <g className="seal-spin">
          <text
            fill="#ecd396"
            fontSize={rtl ? 15 : 12.5}
            fontWeight={700}
            letterSpacing={rtl ? 0 : 3}
            style={{ textTransform: rtl ? "none" : "uppercase", direction: "ltr", unicodeBidi: "plaintext" }}
            fontFamily="var(--font-body), var(--font-ar), sans-serif"
          >
            <textPath href="#seal-ring-path" {...(rtl ? {} : { textLength: 760, lengthAdjust: "spacing" as const })}>
              {ring}
            </textPath>
          </text>
        </g>

        <circle cx="150" cy="150" r="104" fill="none" stroke="#d4af5a" strokeOpacity="0.4" strokeDasharray="2 5" />

        <g className="seal-spin-rev" opacity="0.5">
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx="150" cy="150" rx="92" ry="34" fill="none" stroke="#d4af5a" strokeOpacity="0.32" strokeWidth="0.7" transform={`rotate(${i * 15} 150 150)`} />
          ))}
        </g>

        <polygon points={backStar} fill="none" stroke="#d4af5a" strokeOpacity="0.45" strokeWidth="1" />
        <polygon points={star} fill="url(#seal-gold)" />
        <circle cx="150" cy="150" r="38" fill="#0b1a33" stroke="#ecd396" strokeOpacity="0.6" />
        <text x="150" y="150" dy="0.36em" textAnchor="middle" fontSize="44" fontWeight="600" fill="#ecd396" fontFamily="var(--font-serif), serif">
          {initial}
        </text>
      </svg>
    </div>
  );
}
