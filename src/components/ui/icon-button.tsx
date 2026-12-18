import Link from "next/link";
import type { ReactNode } from "react";

type Tone = "light" | "dark" | "glass" | "outline";

const TONE_CLASSES: Record<Tone, { root: string; fill: string }> = {
  light: {
    root: "border border-ink/14 bg-paper/92 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_18px_-12px_rgba(23,27,61,0.22)] hover:border-ink hover:text-cream hover:shadow-[0_12px_24px_-12px_rgba(23,27,61,0.42)]",
    fill: "bg-ink",
  },
  dark: {
    root: "border border-ink bg-ink text-cream shadow-[0_10px_22px_-12px_rgba(23,27,61,0.5)] hover:border-clay hover:text-white",
    fill: "bg-clay",
  },
  glass: {
    root: "border border-ink/12 bg-paper/94 text-ink shadow-[0_10px_22px_-12px_rgba(23,27,61,0.28)] hover:border-ink hover:text-cream",
    fill: "bg-ink",
  },
  outline: {
    root: "border border-cream/30 bg-transparent text-cream hover:border-clay hover:text-white",
    fill: "bg-clay",
  },
};

type BaseProps = {
  children: ReactNode;
  ariaLabel: string;
  tone?: Tone;
  active?: boolean;
  badge?: number;
  badgeKey?: number;
  className?: string;
  external?: boolean;
};

type IconButtonProps =
  | (BaseProps & { href: string; onClick?: () => void })
  | (BaseProps & { href?: undefined; onClick?: () => void; disabled?: boolean; ariaPressed?: boolean });

export function AtelierIconButton(props: IconButtonProps) {
  const {
    children,
    ariaLabel,
    tone = "light",
    active = false,
    badge,
    badgeKey,
    className = "",
  } = props;

  const palette = TONE_CLASSES[tone];
  const sharedClass = [
    "group/ibtn relative grid size-10 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full",
    "transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 active:translate-y-0 active:scale-95",
    active ? "border-clay bg-clay text-white shadow-[0_10px_22px_-10px_rgba(44,63,192,0.55)]" : palette.root,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      {!active && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 translate-y-full rounded-full transition-transform duration-300 ease-[var(--ease-soft)] group-hover/ibtn:translate-y-0 ${palette.fill}`}
        />
      )}
      <span className="relative z-10 transition-transform duration-300 ease-[var(--ease-soft)] group-hover/ibtn:scale-110">
        {children}
      </span>
      {badge !== undefined && badge > 0 && (
        <span
          key={badgeKey}
          className="animate-badge-bump absolute end-0.5 top-0.5 z-20 grid min-w-[16px] place-items-center rounded-full bg-clay px-1 text-[9.5px] font-bold leading-4 text-white ring-1 ring-paper"
        >
          {badge}
        </span>
      )}
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a
          href={props.href}
          target="_blank"
          rel="noreferrer"
          onClick={props.onClick}
          aria-label={ariaLabel}
          className={sharedClass}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={props.href} onClick={props.onClick} aria-label={ariaLabel} className={sharedClass}>
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={ariaLabel}
      aria-pressed={props.ariaPressed}
      className={sharedClass}
    >
      {inner}
    </button>
  );
}
