"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X, Phone, Languages } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { useStore } from "./store-provider";
import { useAnimatedPresence } from "@/components/motion/reveal";
import { setLang } from "@/app/actions/lang";

type NavCategory = { slug: string; name: string; nameAr: string | null };

export function Header({
  storeName,
  logoUrl,
  categories,
  announcement,
  instagram,
  phone,
}: {
  storeName: string;
  logoUrl: string;
  categories: NavCategory[];
  announcement: string;
  instagram: string;
  phone: string;
}) {
  const { dict, lang, count, cartBump, setCartOpen, wishlist, hydrated } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  const menuPresence = useAnimatedPresence(menuOpen, 250);
  const searchPresence = useAnimatedPresence(searchOpen, 220);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close overlays on navigation
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  const toggleLang = () =>
    startTransition(async () => {
      await setLang(lang === "ar" ? "fr" : "ar");
      router.refresh();
    });

  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);

  const links = [
    { href: "/", label: dict.home },
    { href: "/boutique", label: dict.shop },
    { href: "/a-propos", label: dict.about },
    { href: "/contact", label: dict.contact },
  ];

  const menuSlide =
    lang === "ar"
      ? menuPresence.exiting
        ? "animate-slide-out"
        : "animate-slide-in"
      : menuPresence.exiting
        ? "animate-slide-out-rtl"
        : "animate-slide-in-rtl";

  return (
    <>
      {announcement && (
        <div className="overflow-hidden bg-ink text-cream">
          <div className="container-x flex min-h-8 items-center justify-center py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-cream/90">
            {announcement}
          </div>
        </div>
      )}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-cream/90 shadow-[0_1px_0_rgb(31_27_23/0.08),0_8px_28px_rgb(31_27_23/0.05)] backdrop-blur-xl"
            : "bg-cream"
        }`}
      >
        <div
          className={`container-x flex items-center gap-3 transition-[height] duration-300 ${
            scrolled ? "h-[52px] md:h-16" : "h-[52px] md:h-20"
          }`}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="-ms-2 grid size-10 place-items-center rounded-full transition hover:bg-linen active:scale-90 lg:hidden"
            aria-label={dict.menu}
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={storeName}>
            {logoUrl ? (
              <img src={logoUrl} alt={storeName} className="h-8 w-auto md:h-11" />
            ) : (
              <span
                className="whitespace-nowrap text-[23px] font-semibold leading-none tracking-tight md:text-[30px]"
                style={{ fontFamily: "var(--font-serif), serif" }}
                dir="ltr"
              >
                {storeName.split(" ")[0]}
                <span className="text-clay">
                  {storeName.split(" ").slice(1).join(" ") ? ` ${storeName.split(" ").slice(1).join(" ")}` : ""}
                </span>
              </span>
            )}
          </Link>

          <nav className="ms-8 hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative shrink-0 whitespace-nowrap px-3.5 py-2 text-sm font-medium transition hover:text-clay ${
                    active ? "text-ink" : "text-ink-soft"
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-clay transition-transform duration-300 rtl:origin-right ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </Link>
              );
            })}
            <div className="group relative">
              <button
                type="button"
                aria-haspopup="true"
                className="flex shrink-0 items-center gap-1 whitespace-nowrap px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:text-clay"
              >
                {dict.categories}
                <ChevronDown className="size-3.5 transition group-hover:rotate-180 group-focus-within:rotate-180" />
              </button>
              <div className="invisible absolute start-0 top-full z-50 w-64 translate-y-2 pt-2 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="rounded-2xl border border-ink/5 bg-white p-2 shadow-xl shadow-ink/8">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/boutique?cat=${c.slug}`}
                      className="block rounded-xl px-3 py-2.5 text-sm transition hover:bg-cream hover:text-clay"
                    >
                      {catName(c)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          <div className="ms-auto flex items-center gap-0.5">
            <button
              type="button"
              onClick={toggleLang}
              disabled={pending}
              className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition hover:bg-linen active:scale-95 sm:px-3 sm:text-sm"
              aria-label="Langue"
            >
              <Languages className="size-4" />
              <span>{dict.language}</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-full transition hover:bg-linen active:scale-90"
              aria-label={dict.search}
            >
              <Search className="size-5" />
            </button>
            <Link
              href="/favoris"
              className="relative hidden size-10 place-items-center rounded-full transition hover:bg-linen active:scale-90 lg:grid"
              aria-label={dict.wishlist}
            >
              <Heart className="size-5" />
              {hydrated && wishlist.length > 0 && (
                <span className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-clay px-1 text-[10px] font-bold leading-4 text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative hidden size-10 place-items-center rounded-full transition hover:bg-linen active:scale-90 lg:grid"
              aria-label={dict.cart}
            >
              <ShoppingBag className="size-5" />
              {hydrated && count > 0 && (
                <span
                  key={cartBump}
                  className="animate-badge-bump absolute end-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-bold leading-[18px] text-cream"
                >
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchPresence.rendered && (
          <div
            className={`border-t border-ink/5 bg-cream ${
              searchPresence.exiting ? "animate-fade-out" : "animate-fade-in"
            }`}
          >
            <form action="/boutique" className="container-x flex items-center gap-3 py-3.5">
              <Search className="size-5 text-stone" />
              <input
                name="q"
                autoFocus
                placeholder={dict.searchPlaceholder}
                aria-label={dict.search}
                className="w-full bg-transparent py-2 text-base outline-none placeholder:text-stone md:text-lg"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-linen active:scale-90 sm:hidden"
                aria-label={dict.close}
              >
                <X className="size-5" />
              </button>
              <button type="submit" className="btn btn-primary hidden py-2.5 sm:inline-flex">
                {dict.search}
              </button>
            </form>
          </div>
        )}
      </header>

      {menuPresence.rendered && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className={`absolute inset-0 bg-ink/45 backdrop-blur-[2px] ${
              menuPresence.exiting ? "animate-fade-out" : "animate-fade-in"
            }`}
            onClick={() => setMenuOpen(false)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={dict.menu}
            className={`absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col bg-cream shadow-2xl ${menuSlide}`}
          >
            <div className="flex h-15 items-center justify-between border-b border-ink/8 px-5">
              <span className="font-display text-2xl font-semibold" dir="ltr">
                {storeName}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="grid size-10 place-items-center rounded-full hover:bg-linen active:scale-90"
                aria-label={dict.close}
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block border-b border-ink/5 py-3.5 text-lg font-medium transition hover:text-clay"
                >
                  {l.label}
                </Link>
              ))}
              <p className="eyebrow mt-6 mb-2">{dict.categories}</p>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/boutique?cat=${c.slug}`}
                  className="block py-2.5 text-ink-soft transition hover:text-clay"
                >
                  {catName(c)}
                </Link>
              ))}
              <Link href="/suivi" className="mt-4 block py-2.5 text-ink-soft hover:text-clay">
                {dict.track}
              </Link>
              <Link href="/favoris" className="block py-2.5 text-ink-soft hover:text-clay">
                {dict.wishlist}
              </Link>
            </nav>
            <div className="space-y-3 border-t border-ink/8 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={toggleLang} className="btn btn-outline w-full">
                <Languages className="size-4" /> {dict.language}
              </button>
              <div className="flex justify-center gap-5 text-sm text-ink-soft">
                {instagram && (
                  <a href={instagram} target="_blank" rel="noreferrer" className="flex items-center gap-1.5">
                    <Instagram className="size-4" /> Instagram
                  </a>
                )}
                {phone && (
                  <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5" dir="ltr">
                    <Phone className="size-4" /> {phone}
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
