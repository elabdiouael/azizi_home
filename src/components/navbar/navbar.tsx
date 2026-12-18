"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Menu, Phone, Truck } from "lucide-react";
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

  const menuPresence = useAnimatedPresence(menuOpen, 260);
  const searchPresence = useAnimatedPresence(searchOpen, 220);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
      {/* 2080 Obsidian & Brushed-Brass Architectural Micro-Ribbon */}
      {announcement && (
        <div className="relative z-30 border-b border-brass/25 bg-ink text-cream">
          <div className="container-x flex min-h-8.5 items-center justify-between gap-4 py-1.5 text-[11px] font-medium tracking-[0.06em] text-cream/88">
            <Link
              href="/suivi"
              className="hidden items-center gap-1.5 text-cream/72 transition-colors hover:text-brass lg:inline-flex"
            >
              <Truck className="size-3.5 text-brass" />
              <span className="link-underline">{dict.track}</span>
            </Link>

            <div className="mx-auto flex items-center justify-center gap-2 text-center">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brass" />
              <span className="truncate">{announcement}</span>
              <span aria-hidden="true" className="hidden size-1.5 shrink-0 rounded-full bg-brass sm:inline-block" />
            </div>

            {phone ? (
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                dir="ltr"
                className="hidden items-center gap-1.5 font-mono text-[11px] text-cream/72 transition-colors hover:text-brass lg:inline-flex"
              >
                <Phone className="size-3 text-brass" />
                <span className="link-underline">{phone}</span>
              </a>
            ) : (
              <span className="hidden lg:inline-block" />
            )}
          </div>
        </div>
      )}

      {/* Morphing 2080 Floating Spatial Capsule Navbar */}
      <header className="sticky top-0 z-40 px-2.5 pt-2 transition-all duration-500 ease-[var(--ease-soft)] sm:px-4 md:pt-3">
        <div
          className={`relative mx-auto flex items-center justify-between gap-2.5 border transition-all duration-500 ease-[var(--ease-soft)] lg:gap-6 ${
            scrolled
              ? "h-[54px] max-w-[1180px] rounded-full border-ink/16 bg-paper/90 px-3 shadow-[0_24px_56px_-18px_rgba(15,33,64,0.3),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:px-4 md:h-[64px] md:px-5"
              : "h-[56px] max-w-[1340px] rounded-full border-ink/11 bg-paper/78 px-3 shadow-[0_14px_36px_-22px_rgba(15,33,64,0.2),inset_0_1px_0_rgba(255,255,255,0.88)] backdrop-blur-xl sm:px-4 md:h-[74px] md:rounded-[28px] md:px-6"
          }`}
        >
          {/* Subtle top champagne-brass specular filament */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-brass/45 to-transparent"
          />

          {/* Zone 1: Mobile Menu Orb + Brand Wordmark Seal */}
          <div className="flex min-w-0 shrink-0 items-center gap-2">
            <AtelierIconButton
              ariaLabel={dict.menu}
              onClick={() => setMenuOpen(true)}
              tone="light"
              className="size-9 md:size-10 lg:hidden"
            >
              <Menu className="size-[17px]" />
            </AtelierIconButton>

            <BrandMark storeName={storeName} logoUrl={logoUrl} compact={scrolled} />
          </div>

          {/* Zone 2: Centered Spatial Navigation Track */}
          <nav
            aria-label={dict.menu}
            className="hidden items-center gap-0.5 rounded-full border border-ink/10 bg-cream/65 p-1 shadow-[inset_0_1px_2px_rgba(15,33,64,0.05)] lg:flex"
          >
            {links.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return <NavLink key={l.href} href={l.href} label={l.label} active={active} />;
            })}
            <CategoriesMenu
              label={dict.categories}
              viewAllLabel={dict.viewAll}
              studioLabel={dict.interactiveStudio}
              categories={categories}
              lang={lang}
            />
          </nav>

          {/* Zone 3: Language Switch + Search + Wishlist + Sculpted Bag */}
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
