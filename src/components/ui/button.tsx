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
  orb,
  sheen,
  size,
  arrow,
  rtl,
  icon,
  fullWidth,
}: {
  children: ReactNode;
  curtain: string;
  orb: string;
  sheen: string;
  size: ButtonSize;
  arrow?: boolean;
  rtl?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const textSwap = typeof children === "string";
  const orbSize =
    size === "lg"
      ? "size-8"
      : size === "md"
        ? "size-7"
        : size === "sm"
          ? "size-6"
          : "size-5";

  return (
    <>
      {/* Liquid upward curtain fill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 translate-y-[104%] rounded-full transition-transform duration-350 ease-[var(--ease-soft)] group-hover/btn:translate-y-0 group-focus-visible/btn:translate-y-0 ${curtain}`}
      />

      {/* Diagonal luminous specular sheen glide on hover */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 -start-1/2 z-[5] w-1/2 -skew-x-24 bg-gradient-to-r from-transparent ${sheen} to-transparent opacity-0 transition-all duration-700 ease-[var(--ease-soft)] group-hover/btn:translate-x-[360%] group-hover/btn:opacity-100 rtl:group-hover/btn:-translate-x-[360%]`}
      />

      {/* Inner hairline jewelry ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] z-[6] rounded-full border border-white/12 transition-colors duration-300 group-hover/btn:border-white/22"
      />

      {/* Foreground sculpted content */}
      <span
        className={`relative z-10 inline-flex items-center gap-2.5 ${
          fullWidth && (arrow || icon) ? "w-full justify-between" : "justify-center"
        }`}
      >
        {/* Optical balance spacer when fullWidth has arrow on right and no icon on left */}
        {fullWidth && arrow && !icon && (
          <span aria-hidden="true" className={`${orbSize} shrink-0 opacity-0`} />
        )}

        {icon && (
          <span
            className={`grid ${orbSize} shrink-0 place-items-center rounded-full transition-all duration-300 ease-[var(--ease-soft)] group-hover/btn:scale-105 ${orb}`}
          >
            {icon}
          </span>
        )}

        {textSwap ? (
          <span className="relative inline-flex overflow-hidden leading-tight">
            <span className="inline-block transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:-translate-y-[125%]">
              {children}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 inline-block translate-y-[125%] transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:translate-y-0"
            >
              {children}
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">{children}</span>
        )}

        {arrow && (
          <span
            className={`grid ${orbSize} shrink-0 place-items-center rounded-full transition-all duration-300 ease-[var(--ease-soft)] group-hover/btn:scale-105 ${orb}`}
          >
            <span className="relative inline-flex size-4 overflow-hidden">
              <Arrow className="size-4 transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:translate-x-5 rtl:group-hover/btn:-translate-x-5" />
              <Arrow
                aria-hidden="true"
                className="absolute inset-0 size-4 -translate-x-5 transition-transform duration-300 ease-[var(--ease-soft)] group-hover/btn:translate-x-0 rtl:translate-x-5 rtl:group-hover/btn:translate-x-0"
              />
            </span>
          </span>
        )}

        {/* Optical balance spacer when fullWidth has icon on left and no arrow on right */}
        {fullWidth && icon && !arrow && (
          <span aria-hidden="true" className={`${orbSize} shrink-0 opacity-0`} />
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

  const { root, curtain, orb, sheen } = getButtonVariantClasses(variant);
  const sizeClass = getButtonSizeClasses(size);
  const padAdjust =
    fullWidth && (arrow || icon)
      ? "px-2.5"
      : arrow && !icon
        ? "pe-2.5"
        : icon && !arrow
          ? "ps-2.5"
          : icon && arrow
            ? "px-2.5"
            : "";

  const sharedClass = [
    "group/btn relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full font-semibold whitespace-nowrap select-none",
    "transition-[transform,color,border-color,box-shadow] duration-300 ease-[var(--ease-soft)]",
    "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50",
    root,
    sizeClass,
    padAdjust,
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
          <ButtonInner
            curtain={curtain}
            orb={orb}
            sheen={sheen}
            size={size}
            arrow={arrow}
            rtl={rtl}
            icon={icon}
            fullWidth={fullWidth}
          >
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
        <ButtonInner
          curtain={curtain}
          orb={orb}
          sheen={sheen}
          size={size}
          arrow={arrow}
          rtl={rtl}
          icon={icon}
          fullWidth={fullWidth}
        >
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
      <ButtonInner
        curtain={curtain}
        orb={orb}
        sheen={sheen}
        size={size}
        arrow={arrow}
        rtl={rtl}
        icon={icon}
        fullWidth={fullWidth}
      >
        {children}
      </ButtonInner>
    </button>
  );
}
