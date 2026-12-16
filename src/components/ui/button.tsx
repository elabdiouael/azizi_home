import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  getButtonSizeClasses,
  getButtonVariantClasses,
  type ButtonSize,
  type ButtonVariant,
} from "@/lib/ui-variants";

type BaseProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  rtl?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  dir?: "ltr" | "rtl";
  ariaLabel?: string;
};

type LinkProps = BaseProps & {
  href: string;
  external?: boolean;
  onClick?: () => void;
};

type NativeButtonProps = BaseProps & {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
};

export type AtelierButtonProps = LinkProps | NativeButtonProps;

function ButtonInner({
  children,
  curtain,
  arrow,
  rtl,
  icon,
}: {
  children: ReactNode;
  curtain: string;
  arrow?: boolean;
  rtl?: boolean;
  icon?: ReactNode;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const textSwap = typeof children === "string";

  return (
    <>
      {/* Curtain wipe layer that floods cleanly upward on hover */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 translate-y-[102%] transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:translate-y-0 group-focus-visible/btn:translate-y-0 ${curtain}`}
      />

      {/* Subtle architectural corner accent ticks that reveal on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute start-1 top-1 size-1.5 border-s border-t border-current opacity-0 transition-all duration-300 group-hover/btn:opacity-60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 end-1 size-1.5 border-b border-e border-current opacity-0 transition-all duration-300 group-hover/btn:opacity-60"
      />

      {/* Foreground content */}
      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
        {icon && (
          <span className="inline-flex shrink-0 transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:scale-110">
            {icon}
          </span>
        )}

        {textSwap ? (
          <span className="relative inline-flex overflow-hidden leading-tight">
            <span className="inline-block transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:-translate-y-[120%]">
              {children}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 inline-block translate-y-[120%] transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:translate-y-0"
            >
              {children}
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">{children}</span>
        )}

        {arrow && (
          <span className="relative inline-flex size-4 shrink-0 overflow-hidden">
            <Arrow className="size-4 transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:translate-x-5 rtl:group-hover/btn:-translate-x-5" />
            <Arrow
              aria-hidden="true"
              className="absolute inset-0 size-4 -translate-x-5 transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:translate-x-0 rtl:translate-x-5 rtl:group-hover/btn:translate-x-0"
            />
          </span>
        )}
      </span>
    </>
  );
}

export function AtelierButton(props: AtelierButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    arrow = false,
    rtl = false,
    icon,
    fullWidth = false,
    className = "",
    dir,
    ariaLabel,
  } = props;

  const { root, curtain } = getButtonVariantClasses(variant);
  const sizeClass = getButtonSizeClasses(size);
  const sharedClass = [
    "group/btn relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[2px] font-semibold whitespace-nowrap select-none",
    "transition-[transform,color,border-color,box-shadow] duration-300 ease-[var(--ease-soft)]",
    "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985]",
    "disabled:pointer-events-none disabled:opacity-50",
    root,
    sizeClass,
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a
          href={props.href}
          target="_blank"
          rel="noreferrer"
          onClick={props.onClick}
          dir={dir}
          aria-label={ariaLabel}
          className={sharedClass}
        >
          <ButtonInner curtain={curtain} arrow={arrow} rtl={rtl} icon={icon}>
            {children}
          </ButtonInner>
        </a>
      );
    }

    return (
      <Link
        href={props.href}
        onClick={props.onClick}
        dir={dir}
        aria-label={ariaLabel}
        className={sharedClass}
      >
        <ButtonInner curtain={curtain} arrow={arrow} rtl={rtl} icon={icon}>
          {children}
        </ButtonInner>
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      dir={dir}
      aria-label={ariaLabel}
      className={sharedClass}
    >
      <ButtonInner curtain={curtain} arrow={arrow} rtl={rtl} icon={icon}>
        {children}
      </ButtonInner>
    </button>
  );
}
