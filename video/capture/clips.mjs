/**
 * The 11 beats of the demo, each recorded as its own clip.
 * Every interaction is a real browser input (mouse move / wheel / click /
 * keyboard / touch) so the app's own hover states, reveals and transitions
 * play for real; time is virtual, so each clip is perfectly smooth at 60 fps.
 */
import { BASE_URL, Clip, openPage, stepUntil } from "./lib/recorder.mjs";

const PRODUCT = "/produit/salon-marocain-moderne-lina";
const ARMCHAIR = "/produit/fauteuil-bouclette-nova";

/** wheel-scroll so that `target`'s top lands at viewport y = `toY` */
async function scrollToEl(c, target, toY, seconds) {
  const b = await c.box(target);
  const dy = Math.round(b.y - toY);
  if (Math.abs(dy) > 2) await c.wheel(dy, seconds);
}

const navLink = (page, name) => page.locator("header").getByRole("link", { name, exact: true }).first();

export const CLIPS = {
  /* 1 — Hero: real page load, 3D backdrop fading in, headline reveal, slow mouse */
  async hero({ page }) {
    // load without stepping, so the CSS intro reveal is still at t=0
    await page.goto(BASE_URL + "/", { waitUntil: "networkidle", timeout: 90000 });
    await page.evaluate(() => document.fonts.ready);
    const c = await new Clip(page, "01-hero").start();
    await c.hold(0.6);
    await c.drift(1.8, { radius: 26, dx: -180, dy: 40 });
    await c.moveTo(1080, 470, { seconds: 1.4, curve: 0.2 }); // over the tilt card
    await c.drift(1.6, { radius: 34, dx: 160, dy: -70 });
    await c.moveTo(640, 560, { seconds: 1.3, curve: 0.18 });
    await c.drift(0.9, { radius: 12 });
    return c.finish();
  },

  /* 2 — Nav hover micro-interactions + Catégories dropdown */
  async nav({ page }) {
    await openPage(page, "/");
    const c = await new Clip(page, "02-nav").start();
    await c.settle(900, 1000 / 30);
    await c.hold(0.3);
    for (const name of ["Boutique", "À propos", "Contact"]) {
      await c.moveToEl(navLink(page, name), { fx: 0.5, fy: 0.55, seconds: 0.55 });
      await c.hold(0.45);
    }
    const cat = page.locator("header").getByRole("button", { name: "Catégories" }).first();
    await c.moveToEl(cat, { fx: 0.45, fy: 0.55, seconds: 0.5 });
    await c.hold(0.7);
    const item = page.locator("header").getByRole("link", { name: /Canapés/ }).first();
    await c.moveToEl(item, { fx: 0.3, fy: 0.5, seconds: 0.55, overshoot: false });
    await c.hold(0.5);
    const item2 = page.locator("header").getByRole("link", { name: /Décoration/ }).first();
    await c.moveToEl(item2, { fx: 0.3, fy: 0.5, seconds: 0.45, overshoot: false });
    await c.hold(0.5);
    await c.moveTo(1180, 560, { seconds: 0.8 }); // leave → dropdown closes
    await c.hold(0.6);
    return c.finish();
  },

  /* 3 — Smooth scroll tour of the homepage */
  async scroll({ page }) {
    await openPage(page, "/");
    const c = await new Clip(page, "03-scroll").start();
    await c.settle(1200, 1000 / 30);
    await c.moveTo(1240, 560, { seconds: 0.01 });
    await c.hold(0.3);
    // features strip
    await c.wheel(560, 1.3);
    c.mark("features");
    await c.drift(0.6, { radius: 6 });
    // Explorer par pièce
    await scrollToEl(c, page.getByRole("heading", { name: "Explorer par pièce" }), 110, 1.4);
    c.mark("categories");
    const cats = page.locator('a[href^="/boutique?cat="]').filter({ hasText: "produits" });
    await c.moveToEl(cats.nth(0), { fx: 0.55, fy: 0.55 });
    await c.hold(0.9);
    await c.moveToEl(cats.nth(1), { fx: 0.45, fy: 0.5 });
    await c.hold(0.9);
    // Nos coups de cœur
    await scrollToEl(c, page.getByRole("heading", { name: "Nos coups de cœur" }), 96, 1.5);
    c.mark("cards");
    const card = page.locator("article").filter({ hasText: "Salon marocain moderne Lina" }).first();
    await c.moveToEl(card, { fx: 0.55, fy: 0.42, seconds: 0.8 });
    c.mark("cardHover");
    await c.hold(1.1);
    const add = card.getByRole("button", { name: "Ajouter au panier" });
    await c.moveToEl(add, { fx: 0.4, fy: 0.5, seconds: 0.5, overshoot: false });
    await c.hold(0.6);
    const sw = card.getByRole("button", { name: "Vert olive" });
    await c.moveToEl(sw, { seconds: 0.55, overshoot: false });
    await c.hold(0.15);
    c.mark("swatch");
    await c.click({ after: 0.9 });
    // second card hover for rhythm
    const card2 = page.locator("article").filter({ hasText: "Canapé d'angle Oslo" }).first();
    await c.moveToEl(card2, { fx: 0.5, fy: 0.4, seconds: 0.7 });
    await c.hold(0.8);
    // promo banner
    await c.moveTo(1250, 520, { seconds: 0.5 });
    await scrollToEl(c, page.getByText("Jusqu'à -30%").first(), 230, 1.6);
    c.mark("promo");
    await c.drift(0.8, { radius: 10 });
    // Showroom en vidéo
    await scrollToEl(c, page.getByRole("heading", { name: /Showroom/ }), 140, 1.4);
    c.mark("showroom");
    const reel = page.locator("article").filter({ has: page.locator("video") }).nth(2);
    await c.moveToEl(reel, { fx: 0.5, fy: 0.5, seconds: 0.7 });
    await c.hold(0.7);
    const play = reel.getByRole("button", { name: /^Vidéo/ });
    await c.moveToEl(play, { seconds: 0.45, overshoot: false });
    c.mark("playVideo");
    await c.click({ after: 0.2 });
    await c.moveTo(1320, 700, { seconds: 0.9 });
    await c.hold(1.6);
    c.mark("closeVideo");
    await page.keyboard.press("Escape");
    await c.hold(0.6);
    // Nouveautés
    await scrollToEl(c, page.getByRole("heading", { name: "Nouveautés" }), 120, 1.6);
    c.mark("nouveautes");
    await c.drift(1.0, { radius: 14, dx: -120 });
    return c.finish();
  },

  /* 4 — Product page: colours, gallery, Vidéo tab */
  async product({ page }) {
    await openPage(page, PRODUCT);
    const c = await new Clip(page, "04-product").start();
    await c.settle(900, 1000 / 30);
    await c.moveTo(1000, 430, { seconds: 0.01 });
    await c.hold(0.3);
    await c.moveToEl(page.getByRole("button", { name: "Caramel", exact: true }).first(), { seconds: 0.6 });
    await c.hold(0.4);
    await c.moveToEl(page.getByRole("button", { name: "Vert olive", exact: true }).first(), { seconds: 0.6 });
    c.mark("olive");
    await c.click({ after: 1.0 });
    await c.moveToEl(page.getByRole("button", { name: "Image 2", exact: true }), { seconds: 0.9 });
    await c.click({ after: 0.8 });
    await c.moveToEl(page.getByRole("button", { name: "Image 3", exact: true }), { seconds: 0.45, overshoot: false });
    await c.click({ after: 0.8 });
    await c.moveToEl(page.getByRole("tab", { name: "Vidéo" }).first(), { seconds: 0.7 });
    c.mark("videoTab");
    await c.click({ after: 0.3 });
    await c.moveTo(780, 620, { seconds: 1.0 });
    await c.hold(1.8);
    return c.finish();
  },

  /* 5 — Studio 3D: drag 360°, angle presets, lighting, exploded view, reset */
  async studio({ page }) {
    await openPage(page, PRODUCT);
    await page.getByRole("tab", { name: "Studio 3D" }).first().click();
    await stepUntil(page, () => document.querySelectorAll("canvas").length >= 2, { maxFrames: 900 });
    // bring the whole viewer + its control dock above the fold
    await page.mouse.move(1200, 500);
    await page.mouse.wheel(0, 96);
    const c = await new Clip(page, "05-studio").start();
    await c.settle(2500, 1000 / 20); // models + env map ready, auto-spin running
    const canvas = page.locator("canvas").nth(1);
    const vb = await c.box(canvas);
    await c.moveTo(vb.x + vb.width * 0.7, vb.y + vb.height * 0.45, { seconds: 0.01 });
    await c.hold(0.6);
    c.mark("drag");
    // 360°: OrbitControls rotates 2π per clientHeight of horizontal drag
    const span = vb.height;
    const y0 = vb.y + vb.height * 0.45;
    const x0 = vb.x + vb.width * 0.82;
    await c.moveTo(x0, y0, { seconds: 0.4, overshoot: false });
    await c.drag(
      [
        { x: x0 - span * 0.5, y: y0 + 18 },
        { x: x0 - span * 0.55 + 4, y: y0 + 22 },
      ],
      1.6,
    );
    await c.moveTo(x0, y0 + 10, { seconds: 0.35, overshoot: false });
    await c.drag([{ x: x0 - span * 0.48, y: y0 - 6 }], 1.3);
    await c.hold(0.5);
    const btn = (name) => page.locator("main").getByRole("button", { name, exact: true }).first();
    c.mark("angles");
    for (const name of ["3/4", "Face", "180°", "Dessus"]) {
      await c.moveToEl(btn(name), { seconds: 0.45, overshoot: false });
      await c.click({ after: 0.75 });
    }
    // back to the 3/4 view so lighting and the exploded view read clearly
    c.mark("back34");
    await c.moveToEl(btn("3/4"), { seconds: 0.5, overshoot: false });
    await c.click({ after: 0.8 });
    c.mark("lighting");
    for (const [name, after] of [["Jour", 0.5], ["Soleil", 0.85], ["Soir", 0.95]]) {
      await c.moveToEl(btn(name), { seconds: 0.45, overshoot: false });
      await c.click({ after });
    }
    c.mark("exploded");
    await c.moveToEl(btn("Éclaté"), { seconds: 0.5, overshoot: false });
    await c.click({ after: 1.1 });
    // slow orbit around the exploded configuration
    c.mark("explodedOrbit");
    await c.moveTo(x0 - span * 0.1, y0, { seconds: 0.55, overshoot: false });
    await c.drag([{ x: x0 - span * 0.42, y: y0 + 8 }], 1.7);
    await c.hold(0.6);
    c.mark("reset");
    await c.moveToEl(btn("Réinitialiser"), { seconds: 0.5, overshoot: false });
    await c.click({ after: 1.3 });
    return c.finish();
  },

  /* 6 — Add to cart: "Ajouté !", toast, drawer, free-delivery bar, qty +/- */
  async cart({ page }) {
    await openPage(page, ARMCHAIR);
    const c = await new Clip(page, "06-cart").start();
    await c.settle(900, 1000 / 30);
    await c.moveTo(1150, 420, { seconds: 0.01 });
    await c.hold(0.3);
    const add = page.locator("main").getByRole("button", { name: /Ajouter au panier/ }).first();
    await c.moveToEl(add, { fx: 0.45, seconds: 0.8 });
    await c.hold(0.25);
    c.mark("add");
    await c.click({ after: 1.4 });
    const drawer = page.getByRole("dialog").last();
    await c.moveToEl(drawer.getByRole("button", { name: "+" }).first(), { seconds: 0.8 });
    c.mark("plus");
    await c.click({ after: 1.1 });
    await c.moveToEl(drawer.getByRole("button", { name: "-" }).first(), { seconds: 0.4, overshoot: false });
    c.mark("minus");
    await c.click({ after: 0.8 });
    await c.moveToEl(drawer.getByRole("button", { name: "+" }).first(), { seconds: 0.4, overshoot: false });
    await c.click({ after: 1.2 });
    return c.finish();
  },

  /* 7 — Checkout: human typing, city, summary, Paiement à la livraison (no submit) */
  async checkout({ page }) {
    await openPage(page, ARMCHAIR);
    await page.locator("main").getByRole("button", { name: /Ajouter au panier/ }).first().click();
    await stepUntil(page, () => localStorage.length > 0 && document.querySelector('[role="dialog"]'));
    await openPage(page, "/commande");
    const c = await new Clip(page, "07-checkout").start();
    await c.settle(900, 1000 / 30);
    await c.moveTo(700, 300, { seconds: 0.01 });
    await c.hold(0.3);
    await c.moveToEl('input[name="customerName"]', { fx: 0.3, seconds: 0.7 });
    await c.click({ after: 0.15 });
    c.mark("typeName");
    await c.type("Yasmine El Idrissi", { cps: 11 });
    await c.hold(0.2);
    await c.moveToEl('input[name="phone"]', { fx: 0.3, seconds: 0.55 });
    await c.click({ after: 0.15 });
    c.mark("typePhone");
    await c.type("06 61 23 45 67", { cps: 10 });
    await c.hold(0.2);
    await c.moveToEl('select[name="city"]', { fx: 0.35, seconds: 0.55 });
    c.mark("city");
    // native <select> popups are OS widgets (not in the page) → pick by keyboard focus
    await page.locator('select[name="city"]').focus();
    await c.hold(0.35);
    await page.locator('select[name="city"]').selectOption("Casablanca");
    await c.hold(0.9);
    // the payment step is its own clip (07b-cod)
    return c.finish();
  },

  /* 7b — Paiement à la livraison: the form already filled (as in 07), scroll to the payment block */
  async cod({ page }) {
    await openPage(page, ARMCHAIR);
    await page.locator("main").getByRole("button", { name: /Ajouter au panier/ }).first().click();
    await stepUntil(page, () => localStorage.length > 0 && document.querySelector('[role="dialog"]'));
    await openPage(page, "/commande");
    await page.fill('input[name="customerName"]', "Yasmine El Idrissi");
    await page.fill('input[name="phone"]', "06 61 23 45 67");
    await page.selectOption('select[name="city"]', "Casablanca");
    await page.fill('input[name="address"]', "24 Rue Ibn Battouta, Maârif");
    await page.locator("body").click({ position: { x: 5, y: 300 } });
    const c = await new Clip(page, "07b-cod").start();
    await c.settle(700, 1000 / 30);
    await c.moveTo(760, 520, { seconds: 0.01 });
    await c.hold(0.3);
    const cod = page.locator("main").getByText("Paiement à la livraison", { exact: true }).first();
    await scrollToEl(c, cod, 470, 1.3);
    c.mark("cod");
    await c.moveToEl(cod, { fx: 0.35, seconds: 0.7 });
    await c.click({ after: 1.8 });
    return c.finish();
  },

  /* 8 — Commander via WhatsApp: hover + press state only */
  async whatsapp({ page, context }) {
    await context.route(/wa\.me|whatsapp\.com/, (r) => r.abort());
    context.on("page", (p) => p.close().catch(() => {}));
    await openPage(page, PRODUCT);
    const c = await new Clip(page, "08-whatsapp").start();
    await c.settle(900, 1000 / 30);
    await c.moveTo(1000, 560, { seconds: 0.01 });
    await c.hold(0.3);
    const wa = page.locator("main").getByRole("link", { name: /Commander via WhatsApp/ }).first();
    await c.moveToEl(wa, { fx: 0.42, seconds: 0.8 });
    c.mark("hover");
    await c.hold(1.0);
    c.mark("press");
    await c.click({ holdFrames: 14, after: 0.9 });
    await c.moveTo(1020, 610, { seconds: 0.6 });
    await c.hold(0.4);
    return c.finish();
  },

  /* 9 — Suivi de commande */
  async suivi({ page }) {
    await openPage(page, "/suivi");
    const c = await new Clip(page, "09-suivi").start();
    await c.settle(900, 1000 / 30);
    await c.moveTo(900, 250, { seconds: 0.01 });
    await c.hold(0.3);
    await c.moveToEl('input[name="n"]', { fx: 0.3, seconds: 0.6 });
    await c.click({ after: 0.1 });
    await c.type("AZ10004", { cps: 9 });
    await c.moveToEl('input[name="p"]', { fx: 0.3, seconds: 0.5 });
    await c.click({ after: 0.1 });
    await c.type("0610023757", { cps: 12 });
    const submit = page.locator('main form button[type="submit"], main form button').last();
    await c.moveToEl(submit, { seconds: 0.5 });
    c.mark("submit");
    await c.click({ after: 0.2 });
    await c.framesUntil(() => location.search.includes("n=") && /AZ10004/.test(document.querySelector("main")?.innerText ?? ""), 8);
    c.mark("result");
    await c.hold(0.4);
    await c.wheel(300, 1.2);
    await c.drift(1.6, { radius: 14 });
    return c.finish();
  },

  /* 10 — FR → العربية: full RTL flip */
  async rtl({ page }) {
    await openPage(page, "/");
    const c = await new Clip(page, "10-rtl").start();
    await c.settle(900, 1000 / 30);
    await c.moveTo(900, 420, { seconds: 0.01 });
    await c.hold(0.3);
    await c.moveToEl(page.locator("header").getByRole("button", { name: "Langue" }).first(), { seconds: 0.9 });
    await c.hold(0.35);
    c.mark("click");
    await c.click({ after: 0.05 });
    for (let i = 0; i < 240; i++) {
      await c.frame();
      if (await page.evaluate(() => document.documentElement.dir === "rtl")) break;
    }
    c.mark("flipped");
    await c.hold(0.6);
    await c.moveTo(700, 520, { seconds: 1.2 });
    await c.drift(1.4, { radius: 20, dx: -120 });
    return c.finish();
  },

  /* 11 — Mobile (FR): hero, scroll, bottom nav, add to cart, Studio 3D button */
  async mobile({ page }) {
    await openPage(page, "/");
    const c = await new Clip(page, "11-mobile-fr", { mobile: true }).start();
    await c.hold(1.4);
    c.cursor.x = 230;
    c.cursor.y = 600;
    c.mark("scroll");
    await c.wheel(900, 1.6);
    await c.hold(0.5);
    await scrollToEl(c, page.getByRole("heading", { name: "Nos coups de cœur" }), 70, 1.6);
    await c.hold(0.5);
    const card = page.locator("article").filter({ hasText: "Salon marocain moderne Lina" }).first();
    const add = card.getByRole("button", { name: "Ajouter au panier" });
    const b = await c.box(add);
    c.cursor.x = b.x + b.width / 2;
    c.cursor.y = b.y + b.height / 2;
    c.mark("add");
    await c.click({ after: 1.6 });
    const close = page.getByRole("dialog").last().getByRole("button", { name: "Fermer" }).first();
    const cb = await c.box(close);
    c.cursor.x = cb.x + cb.width / 2;
    c.cursor.y = cb.y + cb.height / 2;
    await c.click({ after: 0.8 });
    const s3d = page.locator("nav").getByRole("button", { name: "Studio 3D" }).last();
    const sb = await c.box(s3d);
    c.cursor.x = sb.x + sb.width / 2;
    c.cursor.y = sb.y + sb.height / 2;
    c.mark("studio");
    await c.click({ after: 0.4 });
    await stepUntil(page, () => document.querySelectorAll("canvas").length >= 2, { maxFrames: 600 });
    await c.hold(2.4);
    return c.finish();
  },

  /* 11b — Mobile (AR): same hero + scroll in Arabic, for the twin-iPhone shot */
  async mobileAr({ page, context }) {
    await context.addCookies([{ name: "lang", value: "ar", url: BASE_URL }]);
    await openPage(page, "/");
    const c = await new Clip(page, "11-mobile-ar", { mobile: true }).start();
    await c.hold(1.4);
    c.cursor.x = 160;
    c.cursor.y = 600;
    await c.wheel(900, 1.6);
    await c.hold(0.5);
    await c.wheel(1200, 1.8);
    await c.hold(1.2);
    return c.finish();
  },
};

export const MOBILE = new Set(["mobile", "mobileAr"]);
