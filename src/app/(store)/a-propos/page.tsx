import Link from "next/link";
import { Truck, HandCoins, ShieldCheck, Headset } from "lucide-react";
import { getDict } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { loc } from "@/lib/i18n";
import { SmartImage } from "@/components/smart-image";

export const metadata = { title: "À propos" };

export default async function AboutPage() {
  const [{ lang, dict }, s] = await Promise.all([getDict(), getSettings()]);
  const values = [
    { icon: ShieldCheck, title: dict.benefitQuality, sub: dict.benefitQualitySub },
    { icon: Truck, title: dict.benefitDelivery, sub: loc(s, "deliveryDelay", lang) },
    { icon: HandCoins, title: dict.benefitCod, sub: dict.benefitCodSub },
    { icon: Headset, title: dict.benefitSupport, sub: dict.benefitSupportSub },
  ];
  return (
    <div className="pb-10">
      <section className="container-x pt-12 text-center md:pt-20">
        <p className="eyebrow mb-4">{dict.about}</p>
        <h1 className="mx-auto max-w-3xl font-display text-5xl font-medium leading-[1.02] md:text-7xl">{loc(s, "aboutTitle", lang)}</h1>
      </section>
      <section className="container-x mt-14">
        <div className="relative aspect-[16/8] overflow-hidden rounded-t-[12rem] rounded-b-3xl bg-linen md:rounded-t-[20rem]">
          <SmartImage src={s.aboutImage} alt={s.storeName} label={s.storeName} className="absolute inset-0 size-full" />
        </div>
      </section>
      <section className="container-x mt-16 grid gap-12 lg:grid-cols-2">
        <p className="font-display text-3xl leading-snug md:text-4xl">{loc(s, "heroSubtitle", lang)}</p>
        <p className="whitespace-pre-line text-lg leading-relaxed text-ink-soft">{loc(s, "aboutText", lang)}</p>
      </section>
      <section className="container-x mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((v) => (
          <div key={v.title} className="rounded-3xl bg-white/70 p-7 ring-1 ring-ink/5">
            <v.icon className="size-7 text-clay" />
            <p className="mt-5 font-semibold">{v.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{v.sub}</p>
          </div>
        ))}
      </section>
      <div className="mt-16 text-center">
        <Link href="/boutique" className="btn btn-primary px-8 py-4">{dict.shopNow}</Link>
      </div>
    </div>
  );
}
