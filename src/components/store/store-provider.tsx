"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Heart, ShoppingBag } from "lucide-react";
import type { Dict, Lang } from "@/lib/i18n";
import type { CardProduct } from "@/lib/card";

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

export type PreviewMode = "3d" | "video" | "photos";

type ToastState = {
  id: number;
  message: string;
  tone: "cart" | "wish" | "info";
  closing?: boolean;
};

type Ctx = {
  lang: Lang;
  dict: Dict;
  settings: PublicSettings;
  items: CartItem[];
  count: number;
  subtotal: number;
  cartBump: number;
  add: (item: CartItem, opts?: { open?: boolean }) => void;
  setQty: (id: number, color: string | null | undefined, qty: number) => void;
  remove: (id: number, color: string | null | undefined) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  wishlist: number[];
  toggleWish: (id: number) => void;
  previewProduct: CardProduct | null;
  previewMode: PreviewMode;
  openPreview: (product: CardProduct, mode?: PreviewMode) => void;
  closePreview: () => void;
  showToast: (message: string, tone?: "cart" | "wish" | "info") => void;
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
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartBump, setCartBump] = useState(0);
  const [previewProduct, setPreviewProduct] = useState<CardProduct | null>(null);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("3d");
  const [toast, setToast] = useState<ToastState | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const toastTimer = useRef<number | null>(null);
  const toastCleanup = useRef<number | null>(null);

  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      const w = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate once from localStorage
      if (Array.isArray(c)) setItems(c);
      if (Array.isArray(w)) setWishlist(w);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const showToast = useCallback((message: string, tone: "cart" | "wish" | "info" = "info") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    if (toastCleanup.current) window.clearTimeout(toastCleanup.current);
    const id = Date.now();
    setToast({ id, message, tone, closing: false });
    toastTimer.current = window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? { ...prev, closing: true } : prev));
      toastCleanup.current = window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 240);
    }, 2200);
  }, []);

  const add = useCallback(
    (item: CartItem, opts?: { open?: boolean }) => {
      setItems((prev) => {
        const existing = prev.find((p) => sameLine(p, item.id, item.color));
        if (existing) {
          return prev.map((p) =>
            sameLine(p, item.id, item.color)
              ? { ...p, ...item, qty: Math.min(p.qty + item.qty, Math.max(item.stock, 1)) }
              : p,
          );
        }
        return [...prev, { ...item, qty: Math.min(item.qty, Math.max(item.stock, 1)) }];
      });
      setCartBump((n) => n + 1);
      showToast(dict.addedToCartToast, "cart");
      if (opts?.open !== false) setCartOpen(true);
    },
    [dict.addedToCartToast, showToast],
  );

  const pathname = usePathname();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync overlays with navigation
    setCartOpen(false);
    setPreviewProduct(null);
  }, [pathname]);

  const setQty = useCallback((id: number, color: string | null | undefined, qty: number) => {
    setItems((prev) =>
      prev
        .map((p) =>
          sameLine(p, id, color) ? { ...p, qty: Math.max(0, Math.min(qty, p.stock || qty)) } : p,
        )
        .filter((p) => p.qty > 0),
    );
  }, []);

  const remove = useCallback((id: number, color: string | null | undefined) => {
    setItems((prev) => prev.filter((p) => !sameLine(p, id, color)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const toggleWish = useCallback(
    (id: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? dict.wishlistRemoved : dict.wishlistAdded, "wish");
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [dict.wishlistAdded, dict.wishlistRemoved, showToast],
  );

  const openPreview = useCallback((product: CardProduct, mode: PreviewMode = "3d") => {
    setPreviewMode(mode);
    setPreviewProduct(product);
  }, []);

  const closePreview = useCallback(() => {
    setPreviewProduct(null);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      dict,
      settings,
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.qty * i.price, 0),
      cartBump,
      add,
      setQty,
      remove,
      clear,
      cartOpen,
      setCartOpen,
      wishlist,
      toggleWish,
      previewProduct,
      previewMode,
      openPreview,
      closePreview,
      showToast,
      hydrated,
    }),
    [
      lang,
      dict,
      settings,
      items,
      cartBump,
      add,
      setQty,
      remove,
      clear,
      cartOpen,
      wishlist,
      toggleWish,
      previewProduct,
      previewMode,
      openPreview,
      closePreview,
      showToast,
      hydrated,
    ],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none fixed inset-x-0 bottom-20 z-[75] flex justify-center px-4 lg:bottom-6 ${
            toast.closing ? "animate-fade-out" : "animate-fade-up"
          }`}
        >
          <div className="inline-flex items-center gap-2.5 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream shadow-xl shadow-ink/20 ring-1 ring-cream/10">
            <span className="grid size-5 place-items-center rounded-full bg-clay text-white">
              {toast.tone === "wish" ? (
                <Heart className="size-3 fill-white" />
              ) : toast.tone === "cart" ? (
                <ShoppingBag className="size-3" />
              ) : (
                <Check className="size-3" />
              )}
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
