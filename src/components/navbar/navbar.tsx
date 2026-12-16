"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Menu } from "lucide-react";
import { useStore } from "@/components/store/store-provider";
import { useAnimatedPresence } from "@/components/motion/reveal";
import { setLang } from "@/app/actions/lang";
import { AtelierIconButton } from "@/components/ui/icon-button";
import { BrandMark } from "./brand-mark";
import { NavLink } from "./nav-link";
import { CategoriesMenu, type NavCategory } from "./categories-menu";
import { NavbarActions } from "./navbar-actions";
import { SearchOverlay } from "./search-overlay";
import { MobileDrawer } from "./mobile-drawer";

export function Navbar({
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
    const onScroll = () => setScrolled(window.scrollY > 14);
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

  const links = [
    { href: "/", label: dict.home },
    { href: "/boutique", label: dict.shop },
    { href: "/a-propos", label: dict.about },
    { href: "/contact", label: dict.contact },
  ];

  return (
    <>
      {announcement && (
        <div className="border-b border-cream/10 bg-ink text-cream">
          <div className="container-x flex min-h-8 items-center justify-center py-1.5 text-center text-[11.5px] font-medium tracking-[0.06em] text-cream/90">
            {announcement}
          </div>
        </div>
      )}

      <header
        className={`sticky top-0 z-40 border-b transition-all duration-400 ease-[var(--ease-soft)] ${
          scrolled
            ? "border-ink/12 bg-paper/90 shadow-[0_14px_38px_-24px_rgb(20_18_16/0.22)] backdrop-blur-xl"
            : "border-ink/8 bg-cream/95 backdrop-blur-sm"
        }`}
      >
        <div
          className={`container-x flex items-center justify-between gap-4 transition-[height] duration-300 lg:gap-8 ${
            scrolled ? "h-[54px] md:h-[68px]" : "h-[54px] md:h-[82px]"
          }`}
        >
          {/* Zone 1: Brand Wordmark (+ Mobile Menu Trigger) */}
          <div className="flex shrink-0 items-center gap-2.5">
            <AtelierIconButton
              ariaLabel={dict.menu}
              onClick={() => setMenuOpen(true)}
              tone="light"
              className="lg:hidden"
            >
              <Menu className="size-[18px]" />
            </AtelierIconButton>

            <BrandMark storeName={storeName} logoUrl={logoUrl} />
          </div>

          {/* Zone 2: Centered 5 single-line navigation controls */}
          <nav aria-label={dict.menu} className="hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return <NavLink key={l.href} href={l.href} label={l.label} active={active} />;
            })}
            <CategoriesMenu
              label={dict.categories}
              viewAllLabel={dict.viewAll}
              categories={categories}
              lang={lang}
            />
          </nav>

          {/* Zone 3: Utilities + Primary Sculpted Bag Trigger */}
          <NavbarActions
            dict={dict}
            pendingLang={pending}
            onToggleLang={toggleLang}
            searchOpen={searchOpen}
            onToggleSearch={() => setSearchOpen((v) => !v)}
            wishlistCount={wishlist.length}
            cartCount={count}
            cartBump={cartBump}
            hydrated={hydrated}
            onOpenCart={() => setCartOpen(true)}
          />
        </div>

        {searchPresence.rendered && (
          <SearchOverlay
            dict={dict}
            lang={lang}
            categories={categories}
            exiting={searchPresence.exiting}
            onClose={() => setSearchOpen(false)}
          />
        )}
      </header>

      {menuPresence.rendered && (
        <MobileDrawer
          storeName={storeName}
          links={links}
          categories={categories}
          instagram={instagram}
          phone={phone}
          dict={dict}
          lang={lang}
          exiting={menuPresence.exiting}
          onClose={() => setMenuOpen(false)}
          onToggleLang={toggleLang}
        />
      )}
    </>
  );
}
