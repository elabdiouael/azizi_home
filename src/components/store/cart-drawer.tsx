"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "./store-provider";
import { useAnimatedPresence } from "@/components/motion/reveal";
import { SmartImage } from "@/components/smart-image";
import { AtelierButton } from "@/components/ui/button";
import { AtelierIconButton } from "@/components/ui/icon-button";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const { dict, lang, settings } = useStore();
  const threshold = settings.freeShippingThreshold;
  if (!threshold) return null;
  const left = threshold - subtotal;
  const pct = Math.min(100, (subtotal / threshold) * 100);
  return (
    <div className="rounded-2xl border border-ink/10 bg-paper/92 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
      <p className="flex items-center gap-2 text-[13px] font-medium">
        <Truck className="size-4 shrink-0 text-clay" />
        {left > 0 ? t(dict, "freeShippingLeft", { n: formatPrice(left, lang) }) : dict.freeShippingReached}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sand/80">
        <div
          className="h-full rounded-full bg-gradient-to-r from-clay via-brass to-clay transition-all duration-500 ease-[var(--ease-soft)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function QtyControl({
  value,
  onChange,
  max,
  size = "sm",
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  size?: "sm" | "lg";
}) {
  const h = size === "lg" ? "h-12" : "h-10";
  const btn = size === "lg" ? "size-9" : "size-7";
  return (
    <div
      className={`inline-flex ${h} items-center gap-1 rounded-full border border-ink/16 bg-paper/95 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_18px_-14px_rgba(20,18,16,0.22)]`}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        className={`grid ${btn} cursor-pointer place-items-center rounded-full text-ink transition-all duration-200 hover:bg-ink hover:text-cream active:scale-90`}
        aria-label="-"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="min-w-7 text-center font-mono text-sm font-semibold tabular-nums text-ink">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={max != null && value >= max}
        className={`grid ${btn} cursor-pointer place-items-center rounded-full text-ink transition-all duration-200 hover:bg-ink hover:text-cream active:scale-90 disabled:opacity-30`}
        aria-label="+"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CartDrawer() {
  const { cartOpen, setCartOpen, items, dict, lang, subtotal, setQty, remove } = useStore();
  const { rendered, exiting } = useAnimatedPresence(cartOpen, 260);

  useEffect(() => {
    if (!cartOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, setCartOpen]);

  if (!rendered) return null;

  const sideAnim =
    lang === "ar"
      ? exiting
        ? "md:animate-slide-out-rtl"
        : "md:animate-slide-in-rtl"
      : exiting
        ? "md:animate-slide-out"
        : "md:animate-slide-in";

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end md:block"
      role="dialog"
      aria-modal="true"
      aria-label={dict.yourCart}
    >
      <div
        className={`absolute inset-0 bg-ink/50 backdrop-blur-xs ${exiting ? "animate-fade-out" : "animate-fade-in"}`}
        onClick={() => setCartOpen(false)}
      />
      <aside
        className={`relative flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[2rem] border-t border-brass/25 bg-cream/98 shadow-2xl backdrop-blur-xl md:absolute md:inset-y-0 md:end-0 md:max-h-none md:max-w-md md:rounded-s-[2rem] md:rounded-e-none md:border-s md:border-t-0 ${
          exiting ? "animate-sheet-down" : "animate-sheet-up"
        } ${sideAnim}`}
      >
        <div className="flex justify-center pt-2.5 pb-0.5 md:hidden">
          <span className="h-1.5 w-11 rounded-full bg-ink/15" />
        </div>
        <div className="flex h-15 items-center justify-between border-b border-ink/8 px-5 md:h-16">
          <h2 className="font-display text-2xl font-semibold">
            {dict.yourCart} <span className="text-base text-stone">({items.reduce((s, i) => s + i.qty, 0)})</span>
          </h2>
          <AtelierIconButton ariaLabel={dict.close} onClick={() => setCartOpen(false)} tone="light">
            <X className="size-4" />
          </AtelierIconButton>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
            <div className="grid size-20 place-items-center rounded-full border border-ink/12 bg-paper shadow-sm">
              <ShoppingBag className="size-8 text-clay" />
            </div>
            <p className="text-ink-soft">{dict.emptyCart}</p>
            <AtelierButton href="/boutique" onClick={() => setCartOpen(false)} variant="primary" size="md" arrow rtl={lang === "ar"}>
              {dict.continueShopping}
            </AtelierButton>
          </div>
        ) : (
          <>
            <div className="px-5 pt-4">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-ink/6 overflow-y-auto px-5">
              {items.map((item) => {
                const name = lang === "ar" && item.nameAr ? item.nameAr : item.name;
                return (
                  <li key={`${item.id}-${item.color}`} className="flex gap-4 py-4">
                    <Link href={`/produit/${item.slug}`} onClick={() => setCartOpen(false)} className="shrink-0">
                      <SmartImage src={item.image} alt={name} label={item.name} className="size-22 rounded-xl md:size-24" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/produit/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="line-clamp-2 text-sm font-medium transition hover:text-clay"
                        >
                          {name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(item.id, item.color)}
                          className="shrink-0 rounded-full p-1.5 text-stone transition hover:bg-linen hover:text-clay active:scale-90"
                          aria-label={dict.remove}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      {item.color && (
                        <p className="mt-0.5 text-xs text-stone">
                          {dict.color}: {item.color}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <QtyControl
                          value={item.qty}
                          max={item.stock}
                          onChange={(v) => setQty(item.id, item.color, v)}
                        />
                        <span className="text-sm font-semibold tabular-nums">
                          {formatPrice(item.price * item.qty, lang)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="space-y-3 border-t border-ink/8 bg-white/70 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center justify-between">
                <span className="text-ink-soft">{dict.subtotal}</span>
                <span className="text-lg font-semibold tabular-nums">{formatPrice(subtotal, lang)}</span>
              </div>
              <AtelierButton
                href="/commande"
                onClick={() => setCartOpen(false)}
                variant="primary"
                size="lg"
                fullWidth
                arrow
                rtl={lang === "ar"}
              >
                {dict.checkout}
              </AtelierButton>
              <p className="text-center text-xs text-stone">{dict.secureOrder}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
