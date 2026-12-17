# Project: azizi_home
_llm_extractor v3.0 · 2026-12-17 13:33 · 44 files · ~13,908 tokens_

> **How to read:** comments and import/using/package lines are stripped; files marked `[sig]` show signatures only: `{ … }` / `...` = body omitted; `[omitted]` = exists in the project but left out (token budget); `***` = redacted secret.

## Overview
**Stack:** Next.js 16, React 19, Three.js, Tailwind, Drizzle, TypeScript, Framer Motion, GSAP, Zod
**Files:** tsx 101, ts 55, css 6, json 4, md 3, sql 2, bash 1, js 1, yaml 1
**Manifests:**
- `package.json` — scripts: dev=`next dev` | build=`next build` | start=`next start` | lint=`eslint` | setup=`tsx scripts/setup.ts` | db:generate=`drizzle-kit generate` | typecheck=`tsc --noEmit` · deps: @libsql/client@0.18.0, @types/three@0.187.0, @vercel/blob@2.9.0, bcryptjs@3.0.3, drizzle-orm@0.45.4, framer-motion@15.0.3, gsap@3.15.1, jose@6.3.1, lucide-react@1.92.0, next@16.5.1, react@19.3.1, react-dom@19.3.1, three@0.187.0, zod@4.6.7 · devDeps: @tailwindcss/turbopack, @types/bcryptjs, @types/node, @types/react, @types/react-dom, drizzle-kit, eslint, eslint-config-next, tailwindcss, tsx, typescript

### Front routes
- pages: `/` · `/a-propos` · `/admin` · `/admin/categories` · `/admin/clients` · `/admin/commandes` · `/admin/commandes/[id]` · `/admin/contenu` · `/admin/coupons` · `/admin/facture/[id]` · `/admin/login` · `/admin/messages` · `/admin/parametres` · `/admin/produits` · `/admin/produits/[id]` · `/admin/produits/nouveau` · `/boutique` · `/commande` · `/commande/merci/[number]` · `/contact` · `/favoris` · `/produit/[slug]` · `/suivi`
- api: `/api/admin/export [GET]` · `/api/upload [POST]` · `/uploads/[...path] [GET]`

## Structure
```
azizi_home/
  .github/workflows/ (1 files omitted)
  drizzle/ (4 files omitted)
  scripts/ (1 files omitted)
  src/
    app/
      (store)/
        a-propos/ (1 files omitted)
        boutique/ (1 files omitted)
        commande/ (2 files omitted)
        contact/ (1 files omitted)
        favoris/
          page.tsx [sig]
        produit/[slug]/
          page.tsx [sig]
        suivi/
          page.tsx [sig]
        … +5 files omitted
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
      admin/ (16 files omitted)
      animations/
        AtelierMotionProvider.tsx [sig]
        … +9 files omitted
      backgrounds/RiadArchitectureCanvas/ (6 files omitted)
      cards/ (8 files omitted)
      landing/ (2 files omitted)
      motion/ (1 files omitted)
      navbar/ (7 files omitted)
      store/
        auto-submit-select.tsx [sig]
        back-to-top-button.tsx [sig]
        contact-form.tsx [sig]
        header.tsx
        order-view.tsx [sig]
        product-card.tsx
        showroom-reels.tsx [sig]
        wishlist-view.tsx [sig]
        … +9 files omitted
      three/ (2 files omitted)
      ui/ (6 files omitted)
      icons.tsx [omitted]
      smart-image.tsx [omitted]
    db/
      bootstrap.ts [sig]
      index.ts [sig]
      schema.ts
      seed-data.ts [omitted]
    lib/
      motion/
        micro-interaction-math.ts [sig]
        micro-interaction-math.test.ts [omitted]
      three/
        ambient-bg-math.ts [sig]
        furniture-models.ts [sig]
        photo-projection-shader.ts [sig]
        procedural-textures.ts [sig]
        riad-architecture-math.ts [sig]
        … +5 files omitted
      admin-data.ts [sig]
      auth.ts [sig]
      card.ts [sig]
      cities.ts
      coupons.ts [sig]
      format.ts [sig]
      lang.ts [sig]
      order-status.ts
      order-token.ts [sig]
      runtime-config.ts [sig]
      session.ts [sig]
      settings-defaults.ts
      settings.ts [sig]
      ui-variants.ts
      uploads.ts
      … +7 files omitted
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

export async function generateMetadata(): Promise<Metadata> { … }

export const viewport: Viewport = {
  themeColor: "#f7f2ea",
};

export default async function RootLayout({ children }: LayoutProps<"/">) { … }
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
import { ProductExperience } from "@/components/store/product-detail";
import { ProductCard } from "@/components/store/product-card";
import { Reveal } from "@/components/motion/reveal";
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
import { ensureDbReady } from "@/db/bootstrap";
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
import { validateGlbHeader } from "@/lib/three/photo-depth-engine";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mp4",
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_RICH_MEDIA_BYTES = 25 * 1024 * 1024;

function resolveUploadSpec(file: File): { ext: string; mime: string; maxBytes: number; isGlb?: boolean } | null {
  if (IMAGE_TYPES[file.type]) {
    return { ext: IMAGE_TYPES[file.type], mime: file.type, maxBytes: MAX_IMAGE_BYTES };
  }
  if (VIDEO_TYPES[file.type]) {
    return { ext: VIDEO_TYPES[file.type], mime: file.type, maxBytes: MAX_RICH_MEDIA_BYTES };
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".glb") || file.type === "model/gltf-binary") {
    return { ext: "glb", mime: "model/gltf-binary", maxBytes: MAX_RICH_MEDIA_BYTES, isGlb: true };
  }
  if (lower.endsWith(".mp4")) {
    return { ext: "mp4", mime: "video/mp4", maxBytes: MAX_RICH_MEDIA_BYTES };
  }
  if (lower.endsWith(".webm")) {
    return { ext: "webm", mime: "video/webm", maxBytes: MAX_RICH_MEDIA_BYTES };
  }
  return null;
}

export async function POST(req: Request) { … }
```

### src/components/animations/AtelierMotionProvider.tsx · signatures only
```tsx
"use client";

import type { ReactNode } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { TouchHoverBridge } from "./TouchHoverBridge";

export function AtelierMotionProvider({ children }: { children: ReactNode }) { … }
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

### src/components/store/back-to-top-button.tsx · signatures only
```tsx
"use client";

import { ArrowUp } from "lucide-react";

export function BackToTopButton({ label }: { label: string }) { … }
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

### src/components/store/header.tsx
```tsx
export { Navbar as Header } from "@/components/navbar/navbar";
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

### src/components/store/product-card.tsx
```tsx
export { ProductCard, type CardProduct } from "@/components/cards/product-card";
```

### src/components/store/showroom-reels.tsx · signatures only
```tsx
"use client";

import { useState } from "react";
import { useStore } from "./store-provider";
import type { CardProduct } from "@/lib/card";
import { ReelCard } from "@/components/cards/reel-card";

export function ShowroomReels({ products }: { products: CardProduct[] }) { … }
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

### src/db/bootstrap.ts · signatures only
```ts
import type { Client } from "@libsql/client";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { client as defaultClient, db as defaultDb, schema } from "./index";
import {
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_MESSAGES,
  SEED_PRODUCTS,
  slugify,
} from "./seed-data";
import { DEFAULT_SETTINGS } from "../lib/settings-defaults";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admins (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS admins_email_unique ON admins (email)`,
  `CREATE TABLE IF NOT EXISTS categories (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    name_ar text,
    slug text NOT NULL,
    description text,
    description_ar text,
    image text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_unique ON categories (slug)`,
  `CREATE TABLE IF NOT EXISTS coupons (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    code text NOT NULL,
    type text DEFAULT 'percent' NOT NULL,
    value integer NOT NULL,
    min_order integer DEFAULT 0 NOT NULL,
    max_uses integer,
    used_count integer DEFAULT 0 NOT NULL,
    active integer DEFAULT 1 NOT NULL,
    expires_at integer,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS coupons_code_unique ON coupons (code)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    phone text,
    email text,
    message text NOT NULL,
    read integer DEFAULT 0 NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    number text NOT NULL,
    customer_name text NOT NULL,
    phone text NOT NULL,
    email text,
    city text NOT NULL,
    address text NOT NULL,
    note text,
    subtotal integer NOT NULL,
    discount integer DEFAULT 0 NOT NULL,
    shipping_fee integer DEFAULT 0 NOT NULL,
    total integer NOT NULL,
    coupon_code text,
    payment_method text DEFAULT 'cod' NOT NULL,
    status text DEFAULT 'new' NOT NULL,
    admin_note text,
    created_at integer DEFAULT (unixepoch()) NOT NULL,
    updated_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS orders_number_unique ON orders (number)`,
  `CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status)`,
  `CREATE INDEX IF NOT EXISTS orders_phone_idx ON orders (phone)`,
  `CREATE TABLE IF NOT EXISTS products (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    name_ar text,
    slug text NOT NULL,
    description text,
    description_ar text,
    price integer NOT NULL,
    compare_at_price integer,
    stock integer DEFAULT 0 NOT NULL,
    sku text,
    category_id integer,
    images text DEFAULT '[]' NOT NULL,
    video_url text,
    model_3d text,
    model_3d_url text,
    spin_frames text DEFAULT '[]' NOT NULL,
    colors text DEFAULT '[]' NOT NULL,
    dimensions text,
    material text,
    featured integer DEFAULT 0 NOT NULL,
    active integer DEFAULT 1 NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL,
    updated_at integer DEFAULT (unixepoch()) NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE no action ON DELETE set null
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS products_slug_unique ON products (slug)`,
  `CREATE INDEX IF NOT EXISTS products_category_idx ON products (category_id)`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    order_id integer NOT NULL,
    product_id integer,
    name text NOT NULL,
    image text,
    price integer NOT NULL,
    quantity integer NOT NULL,
    color text,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE no action ON DELETE set null
  )`,
  `CREATE TABLE IF NOT EXISTS order_events (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    order_id integer NOT NULL,
    status text NOT NULL,
    note text,
    created_at integer DEFAULT (unixepoch()) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE no action ON DELETE cascade
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key text PRIMARY KEY NOT NULL,
    value text NOT NULL
  )`,
];

export async function bootstrapDatabase(
  targetClient: Client,
  targetDb: LibSQLDatabase<typeof schema>,
  opts: { seedDemo?: boolean } = {},
) { … }

const globalForBootstrap = globalThis as unknown as { __aziziDbReady?: Promise<void> };

export function ensureDbReady(): Promise<void> { … }
```

### src/db/index.ts · signatures only
```ts
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { resolveDatabaseAuthToken, resolveDatabaseUrl } from "../lib/runtime-config";

function prepareClientUrl(initialUrl: string): string { … }

const resolvedUrl = prepareClientUrl(resolveDatabaseUrl(process.env));

const globalForDb = globalThis as unknown as { __libsql?: Client; __libsqlUrl?: string };

const client =
  globalForDb.__libsql ??
  createClient({
    url: resolvedUrl,
    authToken: resolveDatabaseAuthToken(process.env),
  });

globalForDb.__libsql = client;
globalForDb.__libsqlUrl = resolvedUrl;

export const db = drizzle(client, { schema });
export { client, resolvedUrl as databaseUrl, schema };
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
    videoUrl: text("video_url"),
    model3d: text("model_3d"),
    model3dUrl: text("model_3d_url"),
    spinFrames: text("spin_frames", { mode: "json" }).$type<string[]>().notNull().default([]),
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
import { ensureDbReady } from "@/db/bootstrap";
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
import { ensureDbReady } from "@/db/bootstrap";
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
  description?: string | null;
  descriptionAr?: string | null;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  videoUrl?: string | null;
  model3d?: string | null;
  model3dUrl?: string | null;
  spinFrames?: string[];
  colors: string[];
  dimensions?: string | null;
  material?: string | null;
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
import { ensureDbReady } from "@/db/bootstrap";

export type CouponResult =
  | { ok: true; code: string; discount: number; label: string }
  | { ok: false; error: string };

export async function evaluateCoupon(rawCode: string, subtotal: number): Promise<CouponResult> { … }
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

### src/lib/runtime-config.ts · signatures only
```ts
import path from "node:path";

export type RuntimeEnv = Record<string, string | undefined>;

const REMOTE_DB_SCHEME = /^(libsql|https?|wss?):\/\//i;

export function isReadOnlyServerless(env: RuntimeEnv = process.env): boolean { … }

export function resolveDatabaseUrl(env: RuntimeEnv = process.env): string { … }

export function resolveDatabaseAuthToken(env: RuntimeEnv = process.env): string | undefined { … }

export function resolveSiteUrl(env: RuntimeEnv = process.env): string { … }

export function resolveMetadataBase(env: RuntimeEnv = process.env): URL { … }

export function resolveUploadDir(env: RuntimeEnv = process.env, cwd = process.cwd()): string { … }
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

### src/lib/settings-defaults.ts
```ts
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
  heroImage: "/media/images/hero-salon.jpg",
  promoTitle: "Jusqu'à -30% sur les salons",
  promoTitleAr: "تخفيضات تصل إلى 30% على الصالونات",
  promoText: "Une sélection de pièces phares à prix doux, pour une durée limitée.",
  promoTextAr: "تشكيلة من أجمل القطع بأثمنة مناسبة، لفترة محدودة.",
  promoImage: "/media/images/velvet-sofa.jpg",
  promoLink: "/boutique?promo=1",
  aboutTitle: "Une maison qui vous ressemble",
  aboutTitleAr: "بيت يشبهك",
  aboutText:
    "Chez Azizi Home, nous sélectionnons des meubles et des objets de décoration qui allient confort, qualité et élégance. Notre équipe vous accompagne du choix jusqu'à la livraison, partout au Maroc.",
  aboutTextAr:
    "في Azizi Home، نختار أثاثاً وقطع ديكور تجمع بين الراحة والجودة والأناقة. فريقنا يرافقك من الاختيار حتى التوصيل، في جميع أنحاء المغرب.",
  aboutImage: "/media/images/travertine-decor.jpg",
  shippingFee: 49,
  freeShippingThreshold: 3000,
  deliveryDelay: "24h à 72h selon la ville",
  deliveryDelayAr: "من 24 إلى 72 ساعة حسب المدينة",
  showroomMapUrl: "",
};
```

### src/lib/settings.ts · signatures only
```ts
import { eq } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import { DEFAULT_SETTINGS, type StoreSettings } from "./settings-defaults";

export { DEFAULT_SETTINGS, type StoreSettings };

export const getSettings = cache(async (): Promise<StoreSettings> => { … });

export async function saveSettings(patch: Partial<StoreSettings>) { … }

export function shippingFor(subtotal: number, s: StoreSettings) { … }

export function whatsappLink(number: string, text?: string) { … }
```

### src/lib/ui-variants.ts
```ts
export type ButtonVariant = "primary" | "clay" | "outline" | "ghost" | "ivory" | "whatsapp";
export type ButtonSize = "xs" | "sm" | "md" | "lg";

export type ProductBadgeState =
  | { kind: "sold-out" }
  | { kind: "discount"; percent: number }
  | { kind: "new" }
  | null;

export function resolveProductBadge(input: {
  stock: number;
  discountPercent: number;
  isNew?: boolean;
}): ProductBadgeState {
  if (input.stock <= 0) return { kind: "sold-out" };
  if (input.discountPercent > 0) return { kind: "discount", percent: input.discountPercent };
  if (input.isNew) return { kind: "new" };
  return null;
}

export function formatEditorialIndex(index: number): string {
  const n = Math.max(1, Math.floor(index) + 1);
  return n < 10 ? `0${n}` : String(n);
}

export function getButtonVariantClasses(variant: ButtonVariant): {
  root: string;
  curtain: string;
  orb: string;
  sheen: string;
} {
  switch (variant) {
    case "primary":
      return {
        root: "border border-ink/90 bg-ink bg-gradient-to-b from-[#24201C] to-[#141210] text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_14px_30px_-14px_rgba(20,18,16,0.58)] hover:border-clay hover:text-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_18px_36px_-12px_rgba(158,83,46,0.52)]",
        curtain: "bg-clay",
        orb: "bg-cream/14 text-cream ring-1 ring-cream/20 group-hover/btn:bg-white group-hover/btn:text-clay group-hover/btn:ring-white/40",
        sheen: "via-white/22",
      };
    case "clay":
      return {
        root: "border border-clay/90 bg-clay bg-gradient-to-b from-[#B5643A] to-[#954B27] text-white shadow-[inset_0_1px_0_rgba(255,244,232,0.28),0_16px_34px_-14px_rgba(158,83,46,0.62)] hover:border-ink hover:text-cream hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_18px_36px_-12px_rgba(20,18,16,0.55)]",
        curtain: "bg-ink",
        orb: "bg-white/18 text-white ring-1 ring-white/28 group-hover/btn:bg-brass group-hover/btn:text-ink group-hover/btn:ring-brass",
        sheen: "via-amber-100/28",
      };
    case "outline":
      return {
        root: "border border-ink/18 bg-paper/92 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_-16px_rgba(20,18,16,0.22)] hover:border-ink hover:text-cream hover:shadow-[0_16px_32px_-14px_rgba(20,18,16,0.42)]",
        curtain: "bg-ink",
        orb: "bg-ink/[0.06] text-ink ring-1 ring-ink/12 group-hover/btn:bg-clay group-hover/btn:text-white group-hover/btn:ring-clay",
        sheen: "via-brass/25",
      };
    case "ivory":
      return {
        root: "border border-cream/80 bg-paper text-ink shadow-[inset_0_1px_0_rgba(255,255,255,1),0_14px_30px_-14px_rgba(0,0,0,0.38)] hover:border-clay hover:text-white hover:shadow-[0_18px_36px_-12px_rgba(158,83,46,0.48)]",
        curtain: "bg-clay",
        orb: "bg-ink/8 text-ink ring-1 ring-ink/12 group-hover/btn:bg-white group-hover/btn:text-clay group-hover/btn:ring-white/40",
        sheen: "via-brass/30",
      };
    case "whatsapp":
      return {
        root: "border border-[#146B43] bg-[#146B43] bg-gradient-to-b from-[#1A8454] to-[#115E3C] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_14px_30px_-14px_rgba(17,94,60,0.58)] hover:border-[#0B3E27] hover:text-white hover:shadow-[0_18px_36px_-12px_rgba(11,62,39,0.58)]",
        curtain: "bg-[#0B3E27]",
        orb: "bg-white/16 text-white ring-1 ring-white/26 group-hover/btn:bg-white group-hover/btn:text-[#0F5A38] group-hover/btn:ring-white",
        sheen: "via-emerald-100/24",
      };
    case "ghost":
      return {
        root: "border border-transparent bg-transparent text-ink hover:border-ink/14 hover:text-ink",
        curtain: "bg-linen/90",
        orb: "bg-ink/[0.06] text-ink group-hover/btn:bg-ink group-hover/btn:text-cream",
        sheen: "via-white/30",
      };
  }
}

export function getButtonSizeClasses(size: ButtonSize): string {
  switch (size) {
    case "xs":
      return "min-h-9 px-4 py-1.5 text-[11.5px] tracking-[0.06em]";
    case "sm":
      return "min-h-10 px-5 py-2 text-xs tracking-[0.06em]";
    case "md":
      return "min-h-12 px-5.5 py-2.5 text-[13px] tracking-[0.05em]";
    case "lg":
      return "min-h-[54px] px-6 py-3 text-[13.5px] tracking-[0.05em]";
  }
}
```

### src/lib/uploads.ts
```ts
import { resolveUploadDir } from "./runtime-config";

export const UPLOAD_DIR = resolveUploadDir(process.env, process.cwd());
```

### src/lib/motion/micro-interaction-math.ts · signatures only
```ts
export type MagneticOffset = {
  x: number;
  y: number;
  glareX: number;
  glareY: number;
};

export type Tilt3DPose = {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  glareOpacity: number;
};

function clamp(v: number, min: number, max: number): number { … }

export function computeMagneticOffset(input: {
  clientX: number;
  clientY: number;
  rectLeft: number;
  rectTop: number;
  rectWidth: number;
  rectHeight: number;
  strength?: number;
  maxShiftPx?: number;
}): MagneticOffset { … }

export function computeTilt3DPose(input: {
  clientX: number;
  clientY: number;
  rectLeft: number;
  rectTop: number;
  rectWidth: number;
  rectHeight: number;
  maxTiltDeg?: number;
}): Tilt3DPose { … }
```

### src/lib/three/ambient-bg-math.ts · signatures only
```ts
export type AmbientQualityProfile = {
  pixelRatio: number;
  antialias: boolean;
  particleCount: number;
  archSegments: number;
  ringSegments: number;
  continuousLoop: boolean;
};

export type ParallaxPose = {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  groupRotY: number;
  groupRotX: number;
  scrollLiftY: number;
};

export function clamp(value: number, min: number, max: number): number { … }

export function dampScalar(current: number, target: number, lambda: number, dt: number): number { … }

export function resolveAmbientQuality(input: {
  viewportWidth: number;
  devicePixelRatio: number;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
}): AmbientQualityProfile { … }

export function computeParallaxPose(input: {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
  elapsed: number;
  isMobile: boolean;
}): ParallaxPose { … }
```

### src/lib/three/furniture-models.ts · signatures only
```ts
import * as THREE from "three";
import type { Model3DArchetype, SwatchSpec } from "@/lib/product-preview";
import type { ProceduralTextureSet } from "./procedural-textures";

export type BuiltFurniture = {
  group: THREE.Group;
  primaryMaterials: THREE.MeshPhysicalMaterial[];
  accentMaterials: THREE.MeshPhysicalMaterial[];
  explodableParts: { mesh: THREE.Object3D; restY: number; liftY: number }[];
  defaultCamera: [number, number, number];
  defaultTarget: [number, number, number];
  dispose: () => void;
};

function createRoundedBoxGeo(w: number, h: number, d: number, r = 0.04, bevel = 0.025) { … }

export function buildFurnitureModel(
  archetype: Model3DArchetype,
  swatch: SwatchSpec,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltFurniture { … }
```

### src/lib/three/photo-projection-shader.ts · signatures only
```ts
import * as THREE from "three";
import type { NormalizedBox } from "./photo-material-extractor";

export type FittedProjection = {
  viewProjMatrix: THREE.Matrix4;
  camPos: THREE.Vector3;
  uvScale: THREE.Vector2;
  uvOffset: THREE.Vector2;
};

export type PhotoProjectionController = {
  setSwatchOverride: (hex: string | null) => void;
  setSelfIllum: (intensity: number) => void;
  setWrapStrength: (strength: number) => void;
  dispose: () => void;
};

export function computeFittedProjectionMatrix(
  samplePoints: readonly THREE.Vector3[],
  photoCamPos: [number, number, number],
  photoTarget: [number, number, number],
  fgBox: NormalizedBox,
  fov = 34,
): FittedProjection { … }

export function attachPhotoProjectionWrapping(options: {
  root: THREE.Group;
  photoMap: THREE.Texture | null;
  photoCamPos: [number, number, number];
  photoTarget: [number, number, number];
  fgBox: NormalizedBox;
  baseLuminance: number;
  initialSwatchHex?: string | null;
}): PhotoProjectionController { … }
```

### src/lib/three/procedural-textures.ts · signatures only
```ts
import * as THREE from "three";

export type ProceduralTextureSet = {
  fabricBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  travertineMap: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
};

function makeCanvas(w: number, h: number) { … }

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet { … }
```

### src/lib/three/riad-architecture-math.ts · signatures only
```ts
export type RiadQualityProfile = {
  pixelRatio: number;
  antialias: boolean;
  continuousLoop: boolean;
  enableShadows: boolean;
  archCurveSegments: number;
  moteCount: number;
  bayPairs: number;
  sunbeamCount: number;
};

export type RiadCameraTrajectory = {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  lanternSway: number;
  sunShift: number;
};

export type RiadViewportFraming = {
  fov: number;
  flankOffsetX: number;
  lanternOffsetX: number;
  sunbeamOffsetX: number;
  basinWidth: number;
};

export function clampValue(value: number, min: number, max: number): number { … }

export function expDamp(current: number, target: number, lambda: number, dt: number): number { … }

export function resolveRiadViewportFraming(aspect: number): RiadViewportFraming { … }

export function resolveRiadQuality(input: {
  viewportWidth: number;
  devicePixelRatio: number;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
}): RiadQualityProfile { … }

export function computeRiadCameraTrajectory(input: {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
  elapsed: number;
  isMobile: boolean;
}): RiadCameraTrajectory { … }
```
## Not included
- omitted (budget): 130 files — see `[omitted]` in Structure
