import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display, Readex_Pro } from "next/font/google";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { resolveMetadataBase } from "@/lib/runtime-config";
import "./globals.css";

// Display: Playfair Display (high-contrast didone, the "engraved" voice of the
// navy & gold look). Text: Manrope. Arabic: Readex Pro for both roles.
const display = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const arabic = Readex_Pro({
  variable: "--font-ar",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: resolveMetadataBase(process.env),
    title: {
      default: `${s.storeName} — Meubles & Décoration au Maroc`,
      template: `%s · ${s.storeName}`,
    },
    description: s.heroSubtitle,
    openGraph: {
      siteName: s.storeName,
      type: "website",
      locale: "fr_MA",
      images: s.heroImage ? [s.heroImage] : undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#14294d",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${display.variable} ${body.variable} ${arabic.variable} antialiased`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
