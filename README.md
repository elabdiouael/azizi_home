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
