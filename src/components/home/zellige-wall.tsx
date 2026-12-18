import Image from "next/image";
import { InstagramIcon } from "@/components/icons";
import { khatamPoints } from "@/components/landing/zellige";

const STAR = khatamPoints(50, 50, 34);
const TILES = [
  { bg: "#14294d", fg: "#d4af5a" },
  { bg: "#2f6b4f", fg: "#f7f1e5" },
  { bg: "#f7f1e5", fg: "#14294d" },
  { bg: "#a67c2e", fg: "#0b1a33" },
];

function Pattern({ n }: { n: number }) {
  const t = TILES[n % TILES.length];
  return (
    <svg viewBox="0 0 100 100" className="size-full" style={{ background: t.bg }}>
      <polygon points={STAR} fill="none" stroke={t.fg} strokeWidth="2.5" />
      <polygon points={khatamPoints(50, 50, 18)} fill={t.fg} opacity="0.9" />
      {[
        [0, 0],
        [100, 0],
        [0, 100],
        [100, 100],
      ].map(([x, y]) => (
        <polygon key={`${x}${y}`} points={khatamPoints(x, y, 22)} fill="none" stroke={t.fg} strokeWidth="2" opacity="0.7" />
      ))}
    </svg>
  );
}

/**
 * Le Mur: an Instagram invitation set into a zellige wall. Photo tiles turn over to their
 * glazed side under the pointer; the gold panel in the middle opens the account.
 */
export function ZelligeWall({ instagramUrl, title, subtitle, images }: { instagramUrl: string; title: string; subtitle: string; images: string[] }) {
  const handle = instagramUrl.replace(/\/+$/, "").split("/").pop() || "instagram";
  const cells = Array.from({ length: 14 }, (_, i) => (i % 3 === 1 ? { kind: "pattern" as const, n: i } : { kind: "photo" as const, src: images[i % Math.max(images.length, 1)], n: i }));

  return (
    <section className="container-x pt-24 md:pt-36">
      <div className="grid grid-cols-4 gap-2 sm:gap-3 md:grid-flow-dense md:grid-cols-6">
        <a
          href={instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="group/ig relative col-span-4 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-[22px] bg-[linear-gradient(150deg,#f3e2b0,#d4af5a_45%,#a67c2e)] px-6 py-10 text-center text-navy-deep shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] md:col-span-2 md:col-start-3 md:row-span-2 md:row-start-1 md:py-6"
        >
          <span className="grid size-14 place-items-center rounded-full border border-navy-deep/30 transition-transform duration-700 ease-[var(--ease-soft)] group-hover/ig:rotate-[360deg]">
            <InstagramIcon className="size-6" />
          </span>
          <span className="font-display text-[1.9rem] font-semibold leading-tight lg:text-[2.2rem]">{title}</span>
          <span className="max-w-[28ch] text-[14px] leading-relaxed text-navy-deep/75">{subtitle}</span>
          <span dir="ltr" className="mt-1 inline-flex h-11 items-center rounded-full bg-navy-deep px-5 text-[14px] font-bold text-gold-light transition-transform duration-300 group-hover/ig:-translate-y-0.5">
            @{handle}
          </span>
        </a>

        {cells.map((c, i) => (
          <div key={i} aria-hidden="true" className={`wall-tile aspect-square ${i >= 8 ? "max-md:hidden" : ""}`}>
            {c.kind === "photo" && c.src ? (
              <div className="wall-tile-inner">
                <div className="wall-face overflow-hidden rounded-[14px]">
                  <Image src={c.src} alt="" fill sizes="(min-width: 768px) 16vw, 25vw" className="object-cover" />
                </div>
                <div className="wall-face wall-back overflow-hidden rounded-[14px]">
                  <Pattern n={c.n} />
                </div>
              </div>
            ) : (
              <div className="size-full overflow-hidden rounded-[14px]">
                <Pattern n={c.n} />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
