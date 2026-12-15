import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { CheckoutForm } from "@/components/store/checkout-form";
import { MOROCCAN_CITIES } from "@/lib/cities";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };

export default async function CheckoutPage() {
  const { dict } = await getDict();
  return (
    <div className="container-x pb-10 pt-8 md:pt-12">
      <h1 className="mb-10 font-display text-5xl font-medium md:text-6xl">{dict.checkoutTitle}</h1>
      <CheckoutForm cities={MOROCCAN_CITIES} />
    </div>
  );
}
