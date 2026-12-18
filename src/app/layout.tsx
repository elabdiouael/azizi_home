import type { Metadata, Viewport } from "next";
import { Readex_Pro, Reem_Kufi } from "next/font/google";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { resolveMetadataBase } from "@/lib/runtime-config";
import "./globals.css";

// Display: Reem Kufi — geometric Kufic letterforms (Latin + Arabic), the same
// grid logic as zellige. Text: Readex Pro, drawn for Arabic and Latin together.
const display = Reem_Kufi({
  variable: "--font-serif",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
});

const body = Readex_Pro({
  variable: "--font-body",
  subsets: ["latin", "arabic"],
  weight: ["300", "400", "500", "600", "700"],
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
  themeColor: "#2c3fc0",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${display.variable} ${body.variable} antialiased`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
