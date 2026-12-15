"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BadgePercent, HandCoins, Loader2, Lock, X } from "lucide-react";
import { useStore } from "./store-provider";
import { FreeShippingBar, QtyControl } from "./cart-drawer";
import { SmartImage } from "@/components/smart-image";
import { formatPrice } from "@/lib/format";
import { checkCoupon, placeOrder } from "@/app/actions/order";

export function CheckoutForm({ cities }: { cities: string[] }) {
  const { items, subtotal, dict, lang, settings, clear, setQty, hydrated } = useStore();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [errField, setErrField] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponPending, startCoupon] = useTransition();

  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const afterDiscount = subtotal - discount;
  const shipping =
    afterDiscount <= 0
      ? 0
      : settings.freeShippingThreshold > 0 && afterDiscount >= settings.freeShippingThreshold
        ? 0
        : settings.shippingFee;
  const total = afterDiscount + shipping;

  const applyCoupon = () => {
    setCouponError(null);
    startCoupon(async () => {
      const res = await checkCoupon(couponInput, subtotal);
      if (res.ok) setCoupon({ code: res.code, discount: res.discount, label: res.label });
      else {
        setCoupon(null);
        setCouponError(res.error);
      }
    });
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setErrField(null);
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "");
    startTransition(async () => {
      const res = await placeOrder({
        customerName: get("customerName"),
        phone: get("phone"),
        email: get("email"),
        city: get("city"),
        address: get("address"),
        note: get("note"),
        website: get("website"),
        couponCode: coupon?.code ?? "",
        items: items.map((i) => ({ id: i.id, qty: i.qty, color: i.color ?? null })),
      });
      if (res.ok) {
        clear();
        router.push(`/commande/merci/${res.number}?t=${res.token}`);
      } else {
        setError(res.error);
        setErrField(res.field ?? null);
      }
    });
  };

  if (hydrated && items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <p className="text-lg text-ink-soft">{dict.emptyCart}</p>
        <Link href="/boutique" className="btn btn-primary mt-6">{dict.continueShopping}</Link>
      </div>
    );
  }

  const fieldCls = (name: string) => `field ${errField === name ? "border-rose-500 ring-2 ring-rose-200" : ""}`;

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <div className="space-y-10">
        <section>
          <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold">
            <span className="grid size-7 place-items-center rounded-full bg-ink text-xs text-cream">1</span>
            {dict.deliveryInfo}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">{dict.fullName} *</span>
              <input name="customerName" required minLength={2} autoComplete="name" className={fieldCls("customerName")} />
            </label>
            <label>
              <span className="mb-1.5 block text-sm font-medium">{dict.phone} *</span>
              <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="06 XX XX XX XX" dir="ltr" className={`${fieldCls("phone")} rtl:text-right`} />
            </label>
            <label>
              <span className="mb-1.5 block text-sm font-medium">{dict.city} *</span>
              <select name="city" required defaultValue="" className={fieldCls("city")}>
                <option value="" disabled>{dict.chooseCity}</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">{dict.address} *</span>
              <input name="address" required minLength={5} autoComplete="street-address" className={fieldCls("address")} />
            </label>
            <label className="sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">{dict.email}</span>
              <input name="email" type="email" autoComplete="email" className={fieldCls("email")} />
            </label>
            <label className="sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">{dict.note}</span>
              <textarea name="note" rows={3} className={fieldCls("note")} />
            </label>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          </div>
        </section>

        <section>
          <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold">
            <span className="grid size-7 place-items-center rounded-full bg-ink text-xs text-cream">2</span>
            {dict.payment}
          </h2>
          <div className="flex items-start gap-4 rounded-2xl border-2 border-ink bg-white p-5">
            <div className="grid size-11 shrink-0 place-items-center rounded-full bg-linen text-clay">
              <HandCoins className="size-5" />
            </div>
            <div>
              <p className="font-semibold">{dict.cod}</p>
              <p className="text-sm text-ink-soft">{dict.codDesc}</p>
            </div>
            <span className="ms-auto mt-1 grid size-5 place-items-center rounded-full border-2 border-ink">
              <span className="size-2.5 rounded-full bg-ink" />
            </span>
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 md:p-8">
          <h2 className="mb-5 font-display text-2xl font-semibold">{dict.orderSummary}</h2>
          <ul className="max-h-80 divide-y divide-ink/5 overflow-y-auto">
            {items.map((i) => (
              <li key={`${i.id}-${i.color}`} className="flex items-center gap-3 py-3">
                <div className="relative shrink-0">
                  <SmartImage src={i.image} alt={i.name} label={i.name} className="size-16 rounded-xl" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{lang === "ar" && i.nameAr ? i.nameAr : i.name}</p>
                  {i.color && <p className="text-xs text-stone">{i.color}</p>}
                  <div className="mt-1.5">
                    <QtyControl value={i.qty} max={i.stock} onChange={(v) => setQty(i.id, i.color, v)} />
                  </div>
                </div>
                <span className="text-sm font-semibold">{formatPrice(i.price * i.qty, lang)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-ink/5 pt-5">
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <span className="flex items-center gap-2 font-medium">
                  <BadgePercent className="size-4" /> {coupon.code} ({coupon.label})
                </span>
                <button type="button" onClick={() => setCoupon(null)} aria-label={dict.remove}>
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder={dict.coupon}
                  className={`${fieldCls("couponCode")} py-2.5 text-sm uppercase`}
                />
                <button type="button" onClick={applyCoupon} disabled={!couponInput || couponPending} className="btn btn-outline py-2.5">
                  {couponPending ? <Loader2 className="size-4 animate-spin" /> : dict.applyCoupon}
                </button>
              </div>
            )}
            {couponError && <p className="mt-2 text-sm text-rose-600">{couponError}</p>}
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-ink/5 pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">{dict.subtotal}</dt>
              <dd className="font-medium">{formatPrice(subtotal, lang)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>{dict.discount}</dt>
                <dd className="font-medium">-{formatPrice(discount, lang)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-soft">{dict.shipping}</dt>
              <dd className="font-medium">{shipping === 0 ? dict.free : formatPrice(shipping, lang)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink/5 pt-3 text-lg">
              <dt className="font-semibold">{dict.total}</dt>
              <dd className="font-bold">{formatPrice(total, lang)}</dd>
            </div>
          </dl>

          <div className="mt-5">
            <FreeShippingBar subtotal={afterDiscount} />
          </div>

          {error && <p className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

          <button disabled={pending || !hydrated} className="btn btn-clay mt-5 h-14 w-full text-base">
            {pending ? (
              <>
                <Loader2 className="size-5 animate-spin" /> {dict.placing}
              </>
            ) : (
              <>
                {dict.placeOrder} · {formatPrice(total, lang)}
              </>
            )}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-stone">
            <Lock className="size-3" /> {dict.secureOrder}
          </p>
        </div>
      </aside>
    </form>
  );
}
