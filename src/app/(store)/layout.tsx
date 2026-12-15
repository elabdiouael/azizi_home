import { StoreProvider } from "@/components/store/store-provider";
import { Header } from "@/components/store/header";
import { CartDrawer } from "@/components/store/cart-drawer";
import { LivePreviewModal } from "@/components/store/live-preview-modal";
import { MobileBottomNav } from "@/components/store/mobile-bottom-nav";
import { Footer } from "@/components/store/footer";
import { getDict } from "@/lib/lang";
import { getSettings, whatsappLink } from "@/lib/settings";
import { getCategories, getFeaturedProducts } from "@/lib/data";
import { toCard } from "@/lib/card";
import { loc } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [{ lang, dict }, settings, categories, featured] = await Promise.all([
    getDict(),
    getSettings(),
    getCategories(),
    getFeaturedProducts(1),
  ]);
  const navCats = categories.map((c) => ({ slug: c.slug, name: c.name, nameAr: c.nameAr }));
  const spotlight = featured[0] ? toCard(featured[0]) : null;

  return (
    <StoreProvider
      lang={lang}
      dict={dict}
      settings={{
        storeName: settings.storeName,
        whatsapp: settings.whatsapp,
        shippingFee: settings.shippingFee,
        freeShippingThreshold: settings.freeShippingThreshold,
      }}
    >
      <Header
        storeName={settings.storeName}
        logoUrl={settings.logoUrl}
        categories={navCats}
        announcement={loc(settings, "announcement", lang)}
        instagram={settings.instagram}
        phone={settings.phone}
      />
      <main>{children}</main>
      <Footer settings={settings} dict={dict} lang={lang} categories={navCats} />
      <CartDrawer />
      <LivePreviewModal />
      <MobileBottomNav spotlight={spotlight} />
      {settings.whatsapp && (
        <a
          href={whatsappLink(settings.whatsapp, `${settings.storeName} — `)}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className="wa-float fixed bottom-5 end-4 z-30 grid size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/15 ring-4 ring-white/60 transition-all duration-300 hover:scale-105 active:scale-95 md:end-5 md:size-14"
        >
          <WhatsAppIcon className="size-6 md:size-7" />
        </a>
      )}
    </StoreProvider>
  );
}
