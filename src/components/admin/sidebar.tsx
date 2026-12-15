"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, ShoppingCart, Package, FolderTree, Users, TicketPercent, Mail, Settings,
  LogOut, Menu, X, ExternalLink, Palette,
} from "lucide-react";
import { logout } from "@/app/actions/auth";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingCart, badge: "orders" },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/categories", label: "Catégories", icon: FolderTree },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/coupons", label: "Codes promo", icon: TicketPercent },
  { href: "/admin/messages", label: "Messages", icon: Mail, badge: "messages" },
  { href: "/admin/contenu", label: "Contenu du site", icon: Palette },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
] as const;

export function AdminSidebar({
  storeName,
  admin,
  badges,
}: {
  storeName: string;
  admin: { name: string; email: string };
  badges: { orders: number; messages: number };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- close drawer on navigation
  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-clay text-sm font-bold text-white">
            {storeName.charAt(0)}
          </span>
          <span className="font-semibold">{storeName}</span>
        </Link>
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Fermer">
          <X className="size-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {NAV.map((item) => {
          const active = "exact" in item && item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const badge = "badge" in item ? badges[item.badge] : 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-ink text-white" : "text-ink-soft hover:bg-stone-100 hover:text-ink"
              }`}
            >
              <item.icon className="size-[18px]" />
              <span className="flex-1">{item.label}</span>
              {badge > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? "bg-white/20" : "bg-clay text-white"}`}>
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-stone-200 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink-soft hover:bg-stone-100">
          <ExternalLink className="size-[18px]" /> Voir la boutique
        </Link>
        <div className="mt-2 flex items-center gap-3 rounded-lg bg-stone-50 px-3 py-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sand text-xs font-bold">
            {admin.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{admin.name}</p>
            <p className="truncate text-xs text-stone">{admin.email}</p>
          </div>
          <form action={logout}>
            <button className="rounded-md p-1.5 text-stone hover:bg-white hover:text-rose-600" aria-label="Déconnexion" title="Déconnexion">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-stone-200 bg-white lg:block">{nav}</aside>
      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-stone-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Menu">
          <Menu className="size-5" />
        </button>
        <span className="font-semibold">{storeName}</span>
        <span className="text-xs text-stone">· Admin</span>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl animate-slide-in-rtl">{nav}</aside>
        </div>
      )}
    </>
  );
}
