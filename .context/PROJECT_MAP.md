# Project: azizihomeapp
_llm_extractor v3.0 · 2026-12-15 18:18 · 44 files · ~13,794 tokens_

> **How to read:** comments and import/using/package lines are stripped; files marked `[sig]` show signatures only: `{ … }` / `...` = body omitted; `[omitted]` = exists in the project but left out (token budget); `***` = redacted secret.

## Overview
**Stack:** Next.js 16, React 19, Tailwind, Drizzle, TypeScript, Zod
**Files:** tsx 60, ts 30, json 4, md 3, bash 1, js 1, yaml 1, sql 1, css 1
**Manifests:**
- `package.json` — scripts: dev=`next dev` | build=`next build` | start=`next start` | lint=`eslint` | setup=`tsx scripts/setup.ts` | db:generate=`drizzle-kit generate` | typecheck=`tsc --noEmit` · deps: @libsql/client@0.18.0, @vercel/blob@2.9.0, bcryptjs@3.0.3, drizzle-orm@0.45.4, jose@6.3.1, lucide-react@1.92.0, next@16.5.1, react@19.3.1, react-dom@19.3.1, zod@4.6.7 · devDeps: @tailwindcss/turbopack, @types/bcryptjs, @types/node, @types/react, @types/react-dom, drizzle-kit, eslint, eslint-config-next, tailwindcss, tsx, typescript

### Front routes
- pages: `/` · `/a-propos` · `/admin` · `/admin/categories` · `/admin/clients` · `/admin/commandes` · `/admin/commandes/[id]` · `/admin/contenu` · `/admin/coupons` · `/admin/facture/[id]` · `/admin/login` · `/admin/messages` · `/admin/parametres` · `/admin/produits` · `/admin/produits/[id]` · `/admin/produits/nouveau` · `/boutique` · `/commande` · `/commande/merci/[number]` · `/contact` · `/favoris` · `/produit/[slug]` · `/suivi`
- api: `/api/admin/export [GET]` · `/api/upload [POST]` · `/uploads/[...path] [GET]`

## Structure
```
azizihomeapp/
  .github/workflows/ (1 files omitted)
  drizzle/ (3 files omitted)
  scripts/ (1 files omitted)
  src/
    app/
      (store)/
        a-propos/
          page.tsx [sig]
        boutique/ (1 files omitted)
        commande/
          merci/[number]/
            page.tsx [sig]
          page.tsx [sig]
        contact/
          page.tsx [sig]
        favoris/
          page.tsx [sig]
        produit/[slug]/
          page.tsx [sig]
        suivi/
          page.tsx [sig]
        error.tsx [sig]
        layout.tsx [sig]
        loading.tsx [sig]
        not-found.tsx [sig]
        page.tsx [omitted]
      actions/
        auth.ts [sig]
        admin.ts [omitted]
        catalog.ts [omitted]
        lang.ts [omitted]
        order.ts [omitted]
      admin/ (17 files omitted)
      api/
        admin/export/
          route.ts [sig]
        upload/
          route.ts [sig]
      uploads/[...path]/ (1 files omitted)
      layout.tsx [sig]
      globals.css [omitted]
      not-found.tsx [omitted]
      robots.ts [omitted]
      sitemap.ts [omitted]
    components/
      admin/ (15 files omitted)
      store/
        auto-submit-select.tsx [sig]
        cart-drawer.tsx [sig]
        contact-form.tsx [sig]
        footer.tsx [sig]
        order-view.tsx [sig]
        product-card.tsx [sig]
        product-detail.tsx [sig]
        store-provider.tsx [sig]
        wishlist-view.tsx [sig]
        checkout-form.tsx [omitted]
        header.tsx [omitted]
      icons.tsx [omitted]
      smart-image.tsx [omitted]
    db/
      index.ts
      schema.ts
    lib/
      admin-data.ts [sig]
      auth.ts [sig]
      card.ts [sig]
      cities.ts
      coupons.ts [sig]
      data.ts [sig]
      format.ts [sig]
      i18n.ts
      lang.ts [sig]
      order-status.ts
      order-token.ts [sig]
      session.ts [sig]
      settings.ts
      uploads.ts
    proxy.ts [omitted]
  README.md
  drizzle.config.ts
  eslint.config.mjs
  next.config.ts
  … +5 files omitted
```

## Files

### README.md
````md
# Azizi Home — Boutique en ligne + Dashboard admin

Site e-commerce pour **Azizi Home** (meubles, salons & décoration au Maroc), avec un tableau de bord complet pour tout gérer.

> **Darija :** site kamel dyal lmahal — l'client kaychouf les produits, kayzid f lpanier w kaydouz la commande (paiement à la livraison) wla b WhatsApp. Mol lmahal kaydkhol l `/admin` w kaygéré koulchi : produits, photos, commandes, clients, codes promo, w les textes dyal site b lfrançais w l3arbiya.

## ✨ Fonctionnalités

### Boutique (clients)
- Design élégant, 100 % responsive (mobile d'abord — la plupart des clients viennent d'Instagram)
- **Français / العربية** avec mise en page RTL automatique
- Accueil : bannière, catégories, coups de cœur, promo, nouveautés, à propos, Instagram
- Boutique avec recherche, filtres (catégorie, prix, promo, dispo) et tri
- Fiche produit : galerie photos, couleurs, stock, dimensions, matière, produits similaires
- Panier latéral + **favoris** (sauvegardés sur le téléphone du client)
- **Commande en 1 page** : paiement à la livraison, liste des villes du Maroc, code promo, livraison offerte à partir d'un montant
- Bouton **« Commander via WhatsApp »** sur chaque produit + bouton WhatsApp flottant
- Page de confirmation + **suivi de commande** (n° + téléphone)
- Formulaire de contact, SEO (sitemap, données structurées produit)

### Admin (`/admin`)
- **Tableau de bord** : chiffre d'affaires, commandes, panier moyen, graphique des ventes, statuts, meilleures ventes, alertes de stock
- **Commandes** : filtres par statut, recherche, détail, changement de statut en 1 clic (Nouvelle → Confirmée → En préparation → Expédiée → Livrée), historique, note interne, bouton WhatsApp/appel client, **bon de livraison imprimable**, export CSV
- Stock **décrémenté automatiquement** à chaque commande et remis en vente si la commande est annulée/retournée
- **Produits** : ajout/modification, upload de photos par glisser-déposer, couleurs, prix barré (promo), stock modifiable directement dans la liste, dupliquer, masquer, mettre en avant
- **Catégories** (FR + AR, image, ordre)
- **Clients** regroupés par téléphone (nb de commandes, total dépensé)
- **Codes promo** (% ou montant fixe, minimum, limite d'utilisation, expiration)
- **Messages** du formulaire de contact
- **Contenu du site** : logo, bandeau d'annonce, bannière, bloc promo, à propos — en FR et AR
- **Paramètres** : coordonnées, WhatsApp, réseaux sociaux, frais de livraison, mot de passe, gestion de l'équipe admin

## 🚀 Démarrage (en local)

```bash
npm install
cp .env.example .env      # puis modifiez AUTH_SECRET
npm run setup             # crée la base + contenu de démonstration
npm run dev
```

- Boutique : http://localhost:3000
- Admin : http://localhost:3000/admin — `admin@azizihome.ma` / `azizi2026` (**changez-le** dans Paramètres)

Le contenu de démonstration (produits, photos Unsplash, commandes fictives) sert d'exemple : supprimez-le ou modifiez-le depuis l'admin.
Pour repartir d'une base vide sans démo : supprimez `data/` puis `npm run setup -- --no-demo`.

## 🌍 Mise en ligne

### Option A — VPS (le plus simple, ex. Hostinger / OVH / Contabo)
```bash
npm install && npm run setup && npm run build
npm start          # ou avec pm2 : pm2 start npm --name azizihome -- start
```
La base (`data/`) et les photos (`uploads/`) restent sur le serveur — pensez à les sauvegarder.

### Option B — Vercel (gratuit) + Turso + Vercel Blob
1. Créez une base gratuite sur [turso.tech](https://turso.tech) → copiez l'URL `libsql://…` et le jeton.
2. Sur Vercel : importez ce dépôt, ajoutez les variables `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`.
3. Dans Vercel → Storage, créez un **Blob store** (pour les photos) : `BLOB_READ_WRITE_TOKEN` est ajouté automatiquement.
4. En local, avec les mêmes variables : `npm run setup` pour créer les tables sur Turso.

## 🧱 Technique
Next.js 16 (App Router, Server Actions) · React 19 · Tailwind CSS 4 · Drizzle ORM · SQLite/libSQL (Turso) · TypeScript.

| Commande | Rôle |
| --- | --- |
| `npm run setup` | Migrations + données de démo (si base vide) |
| `npm run db:generate` | Génère une migration après modification de `src/db/schema.ts` |
| `npm run typecheck` / `npm run lint` | Vérifications |
````

### drizzle.config.ts
```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "file:./data/azizi.db",
    authToken: process.env.DATABASE_AUTH_TOKEN,
  },
});
```

### eslint.config.mjs
```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
```

### next.config.ts
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@libsql/client", "libsql"],
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
```

### src/app/layout.tsx · signatures only
```tsx
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Tajawal } from "next/font/google";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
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

export async function generateMetadata(): Promise<Metadata> { … }

export const viewport: Viewport = {
  themeColor: "#f7f2ea",
};

export default async function RootLayout({ children }: LayoutProps<"/">) { … }
```

### src/app/(store)/error.tsx · signatures only
```tsx
"use client";

export default function StoreError({ reset }: { error: Error; reset: () => void }) { … }
```

### src/app/(store)/layout.tsx · signatures only
```tsx
import { StoreProvider } from "@/components/store/store-provider";
import { Header } from "@/components/store/header";
import { CartDrawer } from "@/components/store/cart-drawer";
import { Footer } from "@/components/store/footer";
import { getDict } from "@/lib/lang";
import { getSettings, whatsappLink } from "@/lib/settings";
import { getCategories } from "@/lib/data";
import { loc } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: LayoutProps<"/">) { … }
```

### src/app/(store)/loading.tsx · signatures only
```tsx
export default function Loading() { … }
```

### src/app/(store)/not-found.tsx · signatures only
```tsx
import Link from "next/link";

export default function NotFound() { … }
```

### src/app/(store)/a-propos/page.tsx · signatures only
```tsx
import Link from "next/link";
import { Truck, HandCoins, ShieldCheck, Headset } from "lucide-react";
import { getDict } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { loc } from "@/lib/i18n";
import { SmartImage } from "@/components/smart-image";

export const metadata = { title: "À propos" };

export default async function AboutPage() { … }
```

### src/app/(store)/commande/page.tsx · signatures only
```tsx
import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { CheckoutForm } from "@/components/store/checkout-form";
import { MOROCCAN_CITIES } from "@/lib/cities";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };

export default async function CheckoutPage() { … }
```

### src/app/(store)/commande/merci/[number]/page.tsx · signatures only
```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { CheckCircle2 } from "lucide-react";
import { db, schema } from "@/db";
import { getDict } from "@/lib/lang";
import { getSettings, whatsappLink } from "@/lib/settings";
import { verifyOrderToken } from "@/lib/order-token";
import { t } from "@/lib/i18n";
import { OrderSummaryCard, StatusTimeline } from "@/components/store/order-view";
import { WhatsAppIcon } from "@/components/icons";

export const metadata = { title: "Merci", robots: { index: false } };

export default async function ThankYouPage({ params, searchParams }: PageProps<"/commande/merci/[number]">) { … }
```

### src/app/(store)/contact/page.tsx · signatures only
```tsx
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { getDict } from "@/lib/lang";
import { getSettings, whatsappLink } from "@/lib/settings";
import { ContactForm } from "@/components/store/contact-form";
import { WhatsAppIcon } from "@/components/icons";

export const metadata = { title: "Contact" };

export default async function ContactPage() { … }
```

### src/app/(store)/favoris/page.tsx · signatures only
```tsx
import { WishlistView } from "@/components/store/wishlist-view";
import { getDict } from "@/lib/lang";

export const metadata = { title: "Favoris", robots: { index: false } };

export default async function WishlistPage() { … }
```

### src/app/(store)/produit/[slug]/page.tsx · signatures only
```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { getProductBySlug, getRelatedProducts } from "@/lib/data";
import { ProductBuyBox, ProductGallery } from "@/components/store/product-detail";
import { ProductCard } from "@/components/store/product-card";
import { toCard } from "@/lib/card";
import { loc } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> { … }

export default async function ProductPage({ params }: PageProps<"/produit/[slug]">) { … }
```

### src/app/(store)/suivi/page.tsx · signatures only
```tsx
import { and, eq } from "drizzle-orm";
import { PackageSearch } from "lucide-react";
import { db, schema } from "@/db";
import { getDict } from "@/lib/lang";
import { normalizePhone } from "@/lib/format";
import { OrderSummaryCard, StatusTimeline } from "@/components/store/order-view";

export const metadata = { title: "Suivi de commande" };

export default async function TrackPage({ searchParams }: PageProps<"/suivi">) { … }
```

### src/app/actions/auth.ts · signatures only
```ts
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, schema } from "@/db";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/lib/session";

const attempts = new Map<string, { n: number; until: number }>();

export async function login(_: unknown, formData: FormData) { … }

export async function logout() { … }
```

### src/app/api/admin/export/route.ts · signatures only
```ts
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getAdmin } from "@/lib/auth";
import type { OrderStatus } from "@/db/schema";
import { STATUS_META } from "@/lib/order-status";

const esc = (v: unknown) => { … };

export async function GET(req: Request) { … }
```

### src/app/api/upload/route.ts · signatures only
```ts
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getAdmin } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/uploads";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const MAX = 8 * 1024 * 1024;

export async function POST(req: Request) { … }
```

### src/components/store/auto-submit-select.tsx · signatures only
```tsx
"use client";

export function AutoSubmitSelect({
  id,
  name,
  defaultValue,
  options,
}: {
  id?: string;
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
}) { … }
```

### src/components/store/cart-drawer.tsx · signatures only
```tsx
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "./store-provider";
import { SmartImage } from "@/components/smart-image";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

export function FreeShippingBar({ subtotal }: { subtotal: number }) { … }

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
}) { … }

export function CartDrawer() { … }
```

### src/components/store/contact-form.tsx · signatures only
```tsx
"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { sendContactMessage } from "@/app/actions/order";
import { useStore } from "./store-provider";

export function ContactForm() { … }
```

### src/components/store/footer.tsx · signatures only
```tsx
import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { FacebookIcon as Facebook, InstagramIcon as Instagram, TikTokIcon as TikTok } from "@/components/icons";
import type { Dict, Lang } from "@/lib/i18n";
import type { StoreSettings } from "@/lib/settings";

export function Footer({
  settings: s,
  dict,
  lang,
  categories,
}: {
  settings: StoreSettings;
  dict: Dict;
  lang: Lang;
  categories: { slug: string; name: string; nameAr: string | null }[];
}) { … }
```

### src/components/store/order-view.tsx · signatures only
```tsx
import { Check, X } from "lucide-react";
import type { Order, OrderItem, OrderStatus } from "@/db/schema";
import type { Dict, Lang } from "@/lib/i18n";
import { TRACK_STEPS } from "@/lib/order-status";
import { formatDate, formatPrice } from "@/lib/format";
import { SmartImage } from "@/components/smart-image";

export function StatusTimeline({ status, dict }: { status: OrderStatus; dict: Dict }) { … }

export function OrderSummaryCard({
  order,
  items,
  dict,
  lang,
}: {
  order: Order;
  items: OrderItem[];
  dict: Dict;
  lang: Lang;
}) { … }
```

### src/components/store/product-card.tsx · signatures only
```tsx
"use client";

import Link from "next/link";
import { Heart, Plus, ShoppingBag } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { useStore } from "./store-provider";
import { discountPercent, formatPrice } from "@/lib/format";

export type { CardProduct } from "@/lib/card";
import type { CardProduct } from "@/lib/card";

export function ProductCard({ product, priority }: { product: CardProduct; priority?: boolean }) { … }
```

### src/components/store/product-detail.tsx · signatures only
```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Heart, Ruler, Package, Truck, HandCoins, Share2 } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { WhatsAppIcon } from "@/components/icons";
import { QtyControl } from "./cart-drawer";
import { useStore } from "./store-provider";
import { discountPercent, formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

export type DetailProduct = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: string[];
  colors: string[];
  dimensions: string | null;
  material: string | null;
  sku: string | null;
  categoryName: string | null;
};

export function ProductGallery({ images, name }: { images: string[]; name: string }) { … }

export function ProductBuyBox({ product }: { product: DetailProduct }) { … }
```

### src/components/store/store-provider.tsx · signatures only
```tsx
"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { Dict, Lang } from "@/lib/i18n";

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  nameAr?: string | null;
  image?: string | null;
  price: number;
  qty: number;
  color?: string | null;
  stock: number;
};

export type PublicSettings = {
  storeName: string;
  whatsapp: string;
  shippingFee: number;
  freeShippingThreshold: number;
};

type Ctx = {
  lang: Lang;
  dict: Dict;
  settings: PublicSettings;
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: CartItem, opts?: { open?: boolean }) => void;
  setQty: (id: number, color: string | null | undefined, qty: number) => void;
  remove: (id: number, color: string | null | undefined) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  wishlist: number[];
  toggleWish: (id: number) => void;
  hydrated: boolean;
};

const StoreContext = createContext<Ctx | null>(null);

const CART_KEY = "azizi_cart_v1";
const WISH_KEY = "azizi_wish_v1";

const sameLine = (a: CartItem, id: number, color?: string | null) =>
  a.id === id && (a.color ?? "") === (color ?? "");

export function StoreProvider({
  children,
  lang,
  dict,
  settings,
}: {
  children: React.ReactNode;
  lang: Lang;
  dict: Dict;
  settings: PublicSettings;
}) { … }

export function useStore() { … }
```

### src/components/store/wishlist-view.tsx · signatures only
```tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useStore } from "./store-provider";
import { ProductCard, type CardProduct } from "./product-card";
import { fetchCards } from "@/app/actions/catalog";

export function WishlistView() { … }
```

### src/db/index.ts
```ts
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? "file:./data/azizi.db";

if (url.startsWith("file:")) {
  const dir = path.dirname(url.slice("file:".length));
  if (dir && dir !== "." && !fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const globalForDb = globalThis as unknown as { __libsql?: Client };

const client =
  globalForDb.__libsql ??
  createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });

if (process.env.NODE_ENV !== "production") globalForDb.__libsql = client;

export const db = drizzle(client, { schema });
export { schema };
```

### src/db/schema.ts
```ts
import { sql } from "drizzle-orm";
import { integer, sqliteTable, text, index } from "drizzle-orm/sqlite-core";

const createdAt = () =>
  integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`);

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  descriptionAr: text("description_ar"),
  image: text("image"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

export const products = sqliteTable(
  "products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    nameAr: text("name_ar"),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    descriptionAr: text("description_ar"),
    price: integer("price").notNull(),
    compareAtPrice: integer("compare_at_price"),
    stock: integer("stock").notNull().default(0),
    sku: text("sku"),
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    images: text("images", { mode: "json" }).$type<string[]>().notNull().default([]),
    colors: text("colors", { mode: "json" }).$type<string[]>().notNull().default([]),
    dimensions: text("dimensions"),
    material: text("material"),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [index("products_category_idx").on(t.categoryId)],
);

export const ORDER_STATUSES = [
  "new",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    number: text("number").notNull().unique(),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    city: text("city").notNull(),
    address: text("address").notNull(),
    note: text("note"),
    subtotal: integer("subtotal").notNull(),
    discount: integer("discount").notNull().default(0),
    shippingFee: integer("shipping_fee").notNull().default(0),
    total: integer("total").notNull(),
    couponCode: text("coupon_code"),
    paymentMethod: text("payment_method").notNull().default("cod"),
    status: text("status").$type<OrderStatus>().notNull().default("new"),
    adminNote: text("admin_note"),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_phone_idx").on(t.phone)],
);

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  image: text("image"),
  price: integer("price").notNull(),
  quantity: integer("quantity").notNull(),
  color: text("color"),
});

export const orderEvents = sqliteTable("order_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  status: text("status").$type<OrderStatus>().notNull(),
  note: text("note"),
  createdAt: createdAt(),
});

export const coupons = sqliteTable("coupons", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(),
  type: text("type").$type<"percent" | "fixed">().notNull().default("percent"),
  value: integer("value").notNull(),
  minOrder: integer("min_order").notNull().default(0),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  createdAt: createdAt(),
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  message: text("message").notNull(),
  read: integer("read", { mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value", { mode: "json" }).notNull(),
});

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
export type Message = typeof messages.$inferSelect;
```

### src/lib/admin-data.ts · signatures only
```ts
import { and, asc, desc, eq, gte, like, lte, notInArray, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import type { OrderStatus } from "@/db/schema";

const { orders, orderItems, products, messages } = schema;
const VALID = notInArray(orders.status, ["cancelled", "returned"]);

export async function getDashboard(days = 30) { … }

export async function listOrders(opts: { status?: string; q?: string; page?: number }) { … }

export async function listCustomers(q?: string) { … }

export async function unreadMessagesCount() { … }

export async function newOrdersCount() { … }
```

### src/lib/auth.ts · signatures only
```ts
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import { SESSION_COOKIE, verifySession } from "./session";

export const getAdmin = cache(async () => { … });

export async function requireAdmin() { … }
```

### src/lib/card.ts · signatures only
```ts
export type CardProduct = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  colors: string[];
  stock: number;
  createdAt: Date;
  isNew?: boolean;
};

export function toCard(p: CardProduct): CardProduct { … }
```

### src/lib/cities.ts
```ts
export const MOROCCAN_CITIES = [
  "Casablanca", "Rabat", "Marrakech", "Fès", "Tanger", "Agadir", "Meknès", "Oujda",
  "Kénitra", "Tétouan", "Salé", "Témara", "Mohammédia", "El Jadida", "Safi", "Béni Mellal",
  "Nador", "Settat", "Khouribga", "Berrechid", "Taza", "Larache", "Ksar El Kébir", "Khémisset",
  "Guelmim", "Errachidia", "Ouarzazate", "Essaouira", "Al Hoceïma", "Berkane", "Taourirt",
  "Fquih Ben Salah", "Sidi Kacem", "Sidi Slimane", "Inezgane", "Ait Melloul", "Tiznit",
  "Taroudant", "Laâyoune", "Dakhla", "Ifrane", "Azrou", "Chefchaouen", "Midelt", "Youssoufia",
  "Bouskoura", "Dar Bouazza", "Skhirat", "Bouznika", "Benslimane", "Autre",
];
```

### src/lib/coupons.ts · signatures only
```ts
import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

export type CouponResult =
  | { ok: true; code: string; discount: number; label: string }
  | { ok: false; error: string };

export async function evaluateCoupon(rawCode: string, subtotal: number): Promise<CouponResult> { … }
```

### src/lib/data.ts · signatures only
```ts
import { and, asc, desc, eq, gte, inArray, isNotNull, like, lte, ne, or, sql, gt, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";

const { products, categories } = schema;

export async function getCategories() { … }

export async function getCategoriesWithCounts() { … }

export async function getFeaturedProducts(limit = 8) { … }

export async function getNewProducts(limit = 8) { … }

export type ShopQuery = {
  q?: string;
  cat?: string;
  min?: number;
  max?: number;
  promo?: boolean;
  instock?: boolean;
  sort?: string;
  page?: number;
};

export const PAGE_SIZE = 12;

export async function searchProducts(query: ShopQuery) { … }

export async function getProductBySlug(slug: string) { … }

export async function getRelatedProducts(productId: number, categoryId: number | null, limit = 4) { … }

export async function getProductsByIds(ids: number[]) { … }
```

### src/lib/format.ts · signatures only
```ts
export function formatPrice(value: number, lang: "fr" | "ar" = "fr") { … }

export function formatDate(d: Date | number, withTime = false) { … }

export function slugify(input: string) { … }

export function discountPercent(price: number, compareAt?: number | null) { … }

export function normalizePhone(input: string) { … }

export function isPast(d: Date | null | undefined) { … }
```

### src/lib/i18n.ts
```ts
export type Lang = "fr" | "ar";

const fr = {
  home: "Accueil",
  shop: "Boutique",
  categories: "Catégories",
  about: "À propos",
  contact: "Contact",
  track: "Suivre ma commande",
  search: "Rechercher",
  searchPlaceholder: "Rechercher un canapé, une lampe…",
  cart: "Panier",
  wishlist: "Favoris",
  menu: "Menu",
  close: "Fermer",
  shopNow: "Découvrir la boutique",
  viewAll: "Tout voir",
  shopByCategory: "Explorer par pièce",
  shopByCategorySub: "Des collections pensées pour chaque espace de la maison.",
  featured: "Nos coups de cœur",
  featuredSub: "Les pièces préférées de nos clients.",
  newArrivals: "Nouveautés",
  newArrivalsSub: "Fraîchement arrivées au showroom.",
  products: "produits",
  product: "produit",
  addToCart: "Ajouter au panier",
  added: "Ajouté !",
  buyNow: "Commander maintenant",
  orderWhatsapp: "Commander via WhatsApp",
  outOfStock: "Rupture de stock",
  inStock: "En stock",
  lowStock: "Plus que {n} en stock",
  color: "Couleur",
  quantity: "Quantité",
  dimensions: "Dimensions",
  material: "Matière",
  description: "Description",
  details: "Caractéristiques",
  related: "Vous aimerez aussi",
  sale: "Promo",
  new: "Nouveau",
  sortBy: "Trier par",
  sortNewest: "Nouveautés",
  sortPriceAsc: "Prix croissant",
  sortPriceDesc: "Prix décroissant",
  sortName: "Nom (A-Z)",
  allCategories: "Toutes les catégories",
  priceRange: "Prix",
  min: "Min",
  max: "Max",
  onlyPromo: "Promotions uniquement",
  inStockOnly: "Disponible uniquement",
  apply: "Appliquer",
  reset: "Réinitialiser",
  filters: "Filtres",
  noProducts: "Aucun produit ne correspond à votre recherche.",
  results: "{n} résultat(s)",
  previous: "Précédent",
  next: "Suivant",
  yourCart: "Votre panier",
  emptyCart: "Votre panier est vide.",
  continueShopping: "Continuer mes achats",
  subtotal: "Sous-total",
  shipping: "Livraison",
  free: "Offerte",
  discount: "Réduction",
  total: "Total",
  checkout: "Passer la commande",
  remove: "Retirer",
  freeShippingLeft: "Plus que {n} pour la livraison offerte",
  freeShippingReached: "Félicitations, la livraison est offerte !",
  checkoutTitle: "Finaliser la commande",
  deliveryInfo: "Informations de livraison",
  fullName: "Nom complet",
  phone: "Téléphone",
  email: "E-mail (optionnel)",
  city: "Ville",
  chooseCity: "Choisissez votre ville",
  address: "Adresse complète",
  note: "Note pour la livraison (optionnel)",
  payment: "Paiement",
  cod: "Paiement à la livraison",
  codDesc: "Payez en espèces à la réception de votre commande.",
  coupon: "Code promo",
  applyCoupon: "Appliquer",
  couponApplied: "Code appliqué",
  orderSummary: "Récapitulatif",
  placeOrder: "Confirmer la commande",
  placing: "Envoi en cours…",
  thankYou: "Merci pour votre commande !",
  orderReceived:
    "Votre commande {n} a bien été enregistrée. Notre équipe vous appellera très bientôt pour la confirmer.",
  orderNumber: "Numéro de commande",
  confirmWhatsapp: "Confirmer sur WhatsApp",
  trackTitle: "Suivre ma commande",
  trackSub: "Entrez votre numéro de commande et votre téléphone.",
  trackBtn: "Rechercher",
  orderNotFound: "Aucune commande trouvée avec ces informations.",
  status: "Statut",
  status_new: "Reçue",
  status_confirmed: "Confirmée",
  status_preparing: "En préparation",
  status_shipped: "En livraison",
  status_delivered: "Livrée",
  status_cancelled: "Annulée",
  status_returned: "Retournée",
  benefitDelivery: "Livraison partout au Maroc",
  benefitDeliverySub: "Rapide et soignée, jusqu'à chez vous",
  benefitCod: "Paiement à la livraison",
  benefitCodSub: "Vous payez à la réception",
  benefitQuality: "Qualité garantie",
  benefitQualitySub: "Des matériaux choisis avec soin",
  benefitSupport: "Conseil personnalisé",
  benefitSupportSub: "Une équipe à votre écoute",
  followUs: "Suivez-nous sur Instagram",
  followUsSub: "Inspirations, nouveautés et coulisses du showroom.",
  contactTitle: "Parlons de votre projet",
  contactSub: "Une question sur un produit, une commande ou un projet d'aménagement ? Écrivez-nous.",
  message: "Votre message",
  send: "Envoyer",
  messageSent: "Merci ! Votre message a bien été envoyé.",
  openingHours: "Horaires",
  newsletter: "Restez inspirés",
  footerAbout: "Meubles & décoration pour une maison élégante et chaleureuse.",
  help: "Aide",
  shopLinks: "Boutique",
  rights: "Tous droits réservés.",
  required: "Champ obligatoire",
  invalidPhone: "Numéro de téléphone invalide",
  wishlistEmpty: "Vous n'avez pas encore de favoris.",
  pieces: "pièces",
  discoverMore: "En savoir plus",
  language: "العربية",
  whatsappHello: "Bonjour {store}, je suis intéressé(e) par :",
  orderWhatsappMsg: "Bonjour, je viens de passer la commande {n} sur votre site.",
  secureOrder: "Commande sécurisée · aucune carte bancaire requise",
  share: "Partager",
  promoBadge: "Offre limitée",
  promoCta: "Profiter de l'offre",
};

export type Dict = typeof fr;

const ar: Dict = {
  home: "الرئيسية",
  shop: "المتجر",
  categories: "الأقسام",
  about: "من نحن",
  contact: "اتصل بنا",
  track: "تتبع طلبي",
  search: "بحث",
  searchPlaceholder: "ابحث عن كنبة، مصباح…",
  cart: "السلة",
  wishlist: "المفضلة",
  menu: "القائمة",
  close: "إغلاق",
  shopNow: "اكتشف المتجر",
  viewAll: "عرض الكل",
  shopByCategory: "تسوق حسب الغرفة",
  shopByCategorySub: "تشكيلات مصممة لكل ركن في البيت.",
  featured: "اختياراتنا",
  featuredSub: "القطع المفضلة عند زبنائنا.",
  newArrivals: "وصل حديثاً",
  newArrivalsSub: "آخر ما وصل إلى المعرض.",
  products: "منتجات",
  product: "منتج",
  addToCart: "أضف إلى السلة",
  added: "تمت الإضافة!",
  buyNow: "اطلب الآن",
  orderWhatsapp: "اطلب عبر واتساب",
  outOfStock: "نفذ من المخزون",
  inStock: "متوفر",
  lowStock: "بقي {n} فقط",
  color: "اللون",
  quantity: "الكمية",
  dimensions: "الأبعاد",
  material: "المادة",
  description: "الوصف",
  details: "المواصفات",
  related: "قد يعجبك أيضاً",
  sale: "تخفيض",
  new: "جديد",
  sortBy: "ترتيب حسب",
  sortNewest: "الأحدث",
  sortPriceAsc: "السعر: من الأقل",
  sortPriceDesc: "السعر: من الأعلى",
  sortName: "الاسم",
  allCategories: "كل الأقسام",
  priceRange: "السعر",
  min: "من",
  max: "إلى",
  onlyPromo: "التخفيضات فقط",
  inStockOnly: "المتوفر فقط",
  apply: "تطبيق",
  reset: "إعادة تعيين",
  filters: "تصفية",
  noProducts: "لا توجد منتجات مطابقة لبحثك.",
  results: "{n} نتيجة",
  previous: "السابق",
  next: "التالي",
  yourCart: "سلة التسوق",
  emptyCart: "سلتك فارغة.",
  continueShopping: "متابعة التسوق",
  subtotal: "المجموع الفرعي",
  shipping: "التوصيل",
  free: "مجاني",
  discount: "الخصم",
  total: "المجموع",
  checkout: "إتمام الطلب",
  remove: "حذف",
  freeShippingLeft: "بقي {n} للحصول على توصيل مجاني",
  freeShippingReached: "مبروك، التوصيل مجاني!",
  checkoutTitle: "إتمام الطلب",
  deliveryInfo: "معلومات التوصيل",
  fullName: "الاسم الكامل",
  phone: "رقم الهاتف",
  email: "البريد الإلكتروني (اختياري)",
  city: "المدينة",
  chooseCity: "اختر مدينتك",
  address: "العنوان الكامل",
  note: "ملاحظة للتوصيل (اختياري)",
  payment: "الدفع",
  cod: "الدفع عند الاستلام",
  codDesc: "ادفع نقداً عند استلام طلبك.",
  coupon: "كود التخفيض",
  applyCoupon: "تطبيق",
  couponApplied: "تم تطبيق الكود",
  orderSummary: "ملخص الطلب",
  placeOrder: "تأكيد الطلب",
  placing: "جاري الإرسال…",
  thankYou: "شكراً على طلبك!",
  orderReceived: "تم تسجيل طلبك {n} بنجاح. سيتصل بك فريقنا قريباً لتأكيده.",
  orderNumber: "رقم الطلب",
  confirmWhatsapp: "تأكيد عبر واتساب",
  trackTitle: "تتبع طلبي",
  trackSub: "أدخل رقم الطلب ورقم هاتفك.",
  trackBtn: "بحث",
  orderNotFound: "لم يتم العثور على أي طلب بهذه المعلومات.",
  status: "الحالة",
  status_new: "تم الاستلام",
  status_confirmed: "مؤكد",
  status_preparing: "قيد التحضير",
  status_shipped: "في الطريق",
  status_delivered: "تم التوصيل",
  status_cancelled: "ملغى",
  status_returned: "مرتجع",
  benefitDelivery: "التوصيل لجميع المدن",
  benefitDeliverySub: "سريع وآمن حتى باب منزلك",
  benefitCod: "الدفع عند الاستلام",
  benefitCodSub: "تدفع عند وصول طلبك",
  benefitQuality: "جودة مضمونة",
  benefitQualitySub: "مواد مختارة بعناية",
  benefitSupport: "نصيحة شخصية",
  benefitSupportSub: "فريق رهن إشارتك",
  followUs: "تابعونا على إنستغرام",
  followUsSub: "إلهام، جديد المعرض وكواليسه.",
  contactTitle: "لنتحدث عن مشروعك",
  contactSub: "سؤال حول منتج، طلب أو مشروع تأثيث؟ راسلنا.",
  message: "رسالتك",
  send: "إرسال",
  messageSent: "شكراً! تم إرسال رسالتك بنجاح.",
  openingHours: "أوقات العمل",
  newsletter: "ابقوا ملهمين",
  footerAbout: "أثاث وديكور لبيت أنيق ودافئ.",
  help: "مساعدة",
  shopLinks: "المتجر",
  rights: "جميع الحقوق محفوظة.",
  required: "حقل إلزامي",
  invalidPhone: "رقم الهاتف غير صحيح",
  wishlistEmpty: "لا توجد منتجات في المفضلة بعد.",
  pieces: "قطعة",
  discoverMore: "اكتشف المزيد",
  language: "Français",
  whatsappHello: "السلام عليكم {store}، أنا مهتم بـ:",
  orderWhatsappMsg: "السلام عليكم، قمت بالطلب رقم {n} على موقعكم.",
  secureOrder: "طلب آمن · بدون بطاقة بنكية",
  share: "مشاركة",
  promoBadge: "عرض محدود",
  promoCta: "استفد من العرض",
};

export const dictionaries: Record<Lang, Dict> = { fr, ar };

export function t(dict: Dict, key: keyof Dict, vars?: Record<string, string | number>) {
  let s = dict[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

export function loc<T extends Record<string, unknown>>(
  obj: T,
  field: string,
  lang: Lang,
): string {
  const ar = obj[`${field}Ar`];
  if (lang === "ar" && typeof ar === "string" && ar.trim()) return ar;
  const v = obj[field];
  return typeof v === "string" ? v : "";
}
```

### src/lib/lang.ts · signatures only
```ts
import { cookies } from "next/headers";
import { cache } from "react";
import { dictionaries, type Lang } from "./i18n";

export const getLang = cache(async (): Promise<Lang> => { … });

export async function getDict() { … }
```

### src/lib/order-status.ts
```ts
import type { OrderStatus } from "@/db/schema";

export const STATUS_META: Record<OrderStatus, { label: string; tone: string }> = {
  new: { label: "Nouvelle", tone: "bg-sky-50 text-sky-700 ring-sky-200" },
  confirmed: { label: "Confirmée", tone: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  preparing: { label: "En préparation", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  shipped: { label: "Expédiée", tone: "bg-violet-50 text-violet-700 ring-violet-200" },
  delivered: { label: "Livrée", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  cancelled: { label: "Annulée", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  returned: { label: "Retournée", tone: "bg-stone-100 text-stone-700 ring-stone-300" },
};

export const RELEASED_STATUSES: OrderStatus[] = ["cancelled", "returned"];

export const TRACK_STEPS: OrderStatus[] = ["new", "confirmed", "preparing", "shipped", "delivered"];
```

### src/lib/order-token.ts · signatures only
```ts
import { createHmac, timingSafeEqual } from "node:crypto";

const key = () => process.env.AUTH_SECRET || "dev-only-insecure-secret-change-me-please";

export function signOrderToken(number: string) { … }

export function verifyOrderToken(number: string, token: string | undefined) { … }
```

### src/lib/session.ts · signatures only
```ts
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "azizi_admin";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() { … }

export type SessionPayload = { sub: string; name: string; email: string };

export async function signSession(p: SessionPayload) { … }

export async function verifySession(token?: string): Promise<SessionPayload | null> { … }

export const SESSION_MAX_AGE = MAX_AGE;
```

### src/lib/settings.ts
```ts
import { eq } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";

export type StoreSettings = {
  storeName: string;
  logoUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  openingHours: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  announcement: string;
  announcementAr: string;
  heroEyebrow: string;
  heroEyebrowAr: string;
  heroTitle: string;
  heroTitleAr: string;
  heroSubtitle: string;
  heroSubtitleAr: string;
  heroImage: string;
  promoTitle: string;
  promoTitleAr: string;
  promoText: string;
  promoTextAr: string;
  promoImage: string;
  promoLink: string;
  aboutTitle: string;
  aboutTitleAr: string;
  aboutText: string;
  aboutTextAr: string;
  aboutImage: string;
  shippingFee: number;
  freeShippingThreshold: number;
  deliveryDelay: string;
  deliveryDelayAr: string;
  showroomMapUrl: string;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Azizi Home",
  logoUrl: "",
  phone: "+212 6 00 00 00 00",
  whatsapp: "212600000000",
  email: "contact@azizihome.ma",
  address: "Showroom Azizi Home",
  city: "Casablanca",
  openingHours: "Lun – Sam : 10h – 20h",
  instagram: "https://www.instagram.com/azizihomeofficial/",
  facebook: "",
  tiktok: "",
  announcement: "Livraison partout au Maroc · Paiement à la livraison",
  announcementAr: "التوصيل لجميع مدن المغرب · الدفع عند الاستلام",
  heroEyebrow: "Nouvelle collection",
  heroEyebrowAr: "تشكيلة جديدة",
  heroTitle: "L'art de vivre, chez vous.",
  heroTitleAr: "فن العيش، في بيتك.",
  heroSubtitle:
    "Salons, canapés et objets de décoration choisis avec soin pour donner du caractère à chaque pièce de votre maison.",
  heroSubtitleAr:
    "صالونات، كنابات وقطع ديكور مختارة بعناية لتمنح كل ركن في بيتك طابعاً خاصاً.",
  heroImage:
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=2000&q=80",
  promoTitle: "Jusqu'à -30% sur les salons",
  promoTitleAr: "تخفيضات تصل إلى 30% على الصالونات",
  promoText: "Une sélection de pièces phares à prix doux, pour une durée limitée.",
  promoTextAr: "تشكيلة من أجمل القطع بأثمنة مناسبة، لفترة محدودة.",
  promoImage:
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=80",
  promoLink: "/boutique?promo=1",
  aboutTitle: "Une maison qui vous ressemble",
  aboutTitleAr: "بيت يشبهك",
  aboutText:
    "Chez Azizi Home, nous sélectionnons des meubles et des objets de décoration qui allient confort, qualité et élégance. Notre équipe vous accompagne du choix jusqu'à la livraison, partout au Maroc.",
  aboutTextAr:
    "في Azizi Home، نختار أثاثاً وقطع ديكور تجمع بين الراحة والجودة والأناقة. فريقنا يرافقك من الاختيار حتى التوصيل، في جميع أنحاء المغرب.",
  aboutImage:
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80",
  shippingFee: 49,
  freeShippingThreshold: 3000,
  deliveryDelay: "24h à 72h selon la ville",
  deliveryDelayAr: "من 24 إلى 72 ساعة حسب المدينة",
  showroomMapUrl: "",
};

export const getSettings = cache(async (): Promise<StoreSettings> => {
  try {
    const row = await db.query.settings.findFirst({
      where: eq(schema.settings.key, "store"),
    });
    return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<StoreSettings>) ?? {}) };
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export async function saveSettings(patch: Partial<StoreSettings>) {
  const current = await getSettings();
  const value = { ...current, ...patch };
  await db
    .insert(schema.settings)
    .values({ key: "store", value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
  return value;
}

export function shippingFor(subtotal: number, s: StoreSettings) {
  if (subtotal <= 0) return 0;
  if (s.freeShippingThreshold > 0 && subtotal >= s.freeShippingThreshold) return 0;
  return s.shippingFee;
}

export function whatsappLink(number: string, text?: string) {
  const n = number.replace(/[^\d]/g, "");
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
```

### src/lib/uploads.ts
```ts
import path from "node:path";

export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve( process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "uploads");
```
## Not included
- omitted (budget): 58 files — see `[omitted]` in Structure
