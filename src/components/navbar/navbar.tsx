"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { Phone, Truck } from "lucide-react";
import { useStore } from "@/components/store/store-provider";
import { useAnimatedPresence } from "@/components/motion/reveal";
import { setLang } from "@/app/actions/lang";
import { KhatamGlyph } from "@/components/landing/zellige";
import { NavSilk } from "./nav-silk";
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

  const menuPresence = useAnimatedPresence(menuOpen, 480);
  const searchPresence = useAnimatedPresence(searchOpen, 220);

  const navRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [lens, setLens] = useState({ x: 0, w: 0, visible: false });

  const moveLens = useCallback((el: HTMLElement) => {
    const nav = navRef.current;
    if (!nav) return;
    const n = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setLens({ x: r.left - n.left, w: r.width, visible: true });
  }, []);
  const restLens = useCallback(() => {
    const active = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (active) moveLens(active);
    else setLens((l) => ({ ...l, visible: false }));
  }, [moveLens]);

  useLayoutEffect(() => {
    restLens();
  }, [pathname, lang, scrolled, restLens]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
    };
    const onScrollProgress = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScrollProgress, { passive: true });
    window.addEventListener("resize", onScrollProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScrollProgress);
      window.removeEventListener("resize", onScrollProgress);
    };
  }, []);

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
      {announcement && (
        <div className="relative z-30 bg-navy-deep text-cream">
          <div className="container-x flex min-h-9 items-center justify-between gap-4 py-1.5 text-[12px] font-medium text-cream/80">
            <Link href="/suivi" className="hidden items-center gap-1.5 transition-colors hover:text-gold-light lg:inline-flex">
              <Truck className="size-3.5 text-gold" />
              {dict.track}
            </Link>
            <p className="mx-auto flex items-center justify-center gap-2.5 text-center">
              <KhatamGlyph className="size-2.5 shrink-0 text-gold" />
              <span className="truncate">{announcement}</span>
              <KhatamGlyph className="hidden size-2.5 shrink-0 text-gold sm:block" />
            </p>
            {phone ? (
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                dir="ltr"
                className="hidden items-center gap-1.5 tabular-nums transition-colors hover:text-gold-light lg:inline-flex"
              >
                <Phone className="size-3 text-gold" />
                {phone}
              </a>
            ) : (
              <span className="hidden lg:inline-block" />
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 px-2.5 pt-2 sm:px-4 md:pt-3">
        <div
          className={`nav-capsule relative mx-auto flex items-center justify-between gap-2 overflow-visible rounded-full transition-[max-width,height,box-shadow] duration-700 ease-[var(--ease-soft)] lg:gap-6 ${
            scrolled ? "h-[58px] max-w-[1200px] md:h-[64px]" : "h-[60px] max-w-[1360px] md:h-[76px]"
          }`}
        >
          {/* live engraved-silk surface + gilded edge */}
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
            <NavSilk />
            <span className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-gold-light/70 to-transparent" />
            {/* reading progress, engraved in gold along the bottom edge */}
            <span className="absolute inset-x-8 bottom-0 h-[2px] overflow-hidden rounded-full">
              <span ref={progressRef} className="block h-full origin-left scale-x-0 bg-gradient-to-r from-gold-deep via-gold-light to-gold rtl:origin-right" />
            </span>
          </div>

          <div className="relative flex min-w-0 shrink-0 items-center gap-2 ps-1.5 md:ps-3">
            <MenuMorphButton open={menuOpen} label={dict.menu} onClick={() => setMenuOpen(true)} />
            <BrandMark storeName={storeName} logoUrl={logoUrl} compact={scrolled} />
          </div>

          <nav
            ref={navRef}
            aria-label={dict.menu}
            onMouseLeave={restLens}
            className="relative hidden items-center rounded-full border border-cream/10 bg-navy-deep/40 p-1 lg:flex"
          >
            <span
              aria-hidden="true"
              className="nav-lens pointer-events-none absolute inset-y-1 left-0 rounded-full"
              style={{ width: lens.w, transform: `translateX(${lens.x}px)`, opacity: lens.visible ? 1 : 0 }}
            />
            {links.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return <NavLink key={l.href} href={l.href} label={l.label} active={active} onHover={moveLens} />;
            })}
            <CategoriesMenu
              label={dict.categories}
              viewAllLabel={dict.viewAll}
              studioLabel={dict.interactiveStudio}
              categories={categories}
              lang={lang}
              onHover={moveLens}
            />
          </nav>

          <div className="relative pe-1.5 md:pe-2">
            <NavbarActions
              dict={dict}
              lang={lang}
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
          pendingLang={pending}
          exiting={menuPresence.exiting}
          onClose={() => setMenuOpen(false)}
          onToggleLang={toggleLang}
        />
      )}
    </>
  );
}

/** Two gold strokes that fold into a cross. */
function MenuMorphButton({ open, label, onClick }: { open: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-expanded={open}
      className="group/burger grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-cream/14 bg-cream/[0.05] transition-colors duration-300 hover:border-gold/60 focus-visible:outline-gold-light active:scale-95 lg:hidden"
    >
      <span aria-hidden="true" className="relative block h-3 w-[18px]">
        <span className="absolute inset-x-0 top-0 h-[2px] rounded-full bg-gold-light transition-transform duration-400 ease-[var(--ease-soft)] group-hover/burger:translate-x-[3px] rtl:group-hover/burger:-translate-x-[3px]" />
        <span className="absolute bottom-0 start-0 h-[2px] w-[11px] rounded-full bg-cream transition-[width] duration-400 ease-[var(--ease-soft)] group-hover/burger:w-[18px]" />
      </span>
    </button>
  );
}
