import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Tajawal } from "next/font/google";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { resolveMetadataBase } from "@/lib/runtime-config";
import "./globals.css";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

const arabic = Tajawal({
  variable: "--font-ar",
  subsets: ["arabic"],
  weight: ["400", "500", "700", "800"],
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
  themeColor: "#f7f2ea",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${serif.variable} ${body.variable} ${arabic.variable} antialiased`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
