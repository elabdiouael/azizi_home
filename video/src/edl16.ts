/**
 * 16:9 storyboard (~72 s). Every scene boundary is snapped to the music
 * beat; the main click of most shots is slid onto a beat too.
 */
import { clickAfter, clip, mark } from "./lib/clips";
import { shot, type Cap, type SceneEdl, type Shot } from "./lib/edl";
import { snap } from "./lib/timing";

export type Trans = "leak" | "blurzoom" | "whip" | "whipV" | "match" | "arch" | "zoomout";

export type Scene16 = SceneEdl & { enter?: Trans; enterFrames?: number };

// storyboard targets (s) → snapped to beats/bars
const T = {
  intro: 0,
  hook: snap(4.8),
  hero: snap(9.6),
  cards: snap(20.4, false),
  studio: snap(28.8),
  checkout: snap(39.6, false),
  suivi: snap(46.8, false),
  rtl: snap(50.4, false),
  mobile: snap(55.2, false),
  features: snap(62.4),
  outro: snap(67.2),
  end: snap(72.6, false),
};

export function buildEdl16(fps: number) {
  const f = (s: number) => Math.round(s * fps);
  const S = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, f(v)])) as Record<keyof typeof T, number>;
  const cap = (eyebrow: string | undefined, title: string, a: number, b: number, pos: Cap["pos"] = "bl"): Cap => ({
    eyebrow,
    title,
    start: a,
    end: b,
    pos,
  });

  /* ---------- Hero tour: hero load → nav hovers → scroll through home ---------- */
  const heroShots: Shot[] = [];
  const h0 = S.hero;
  heroShots.push(
    shot(fps, {
      clip: "01-hero",
      from: 0,
      start: h0,
      dur: f(3.6),
      cams: [
        [0, 800, 450, 1],
        [150, 800, 450, 1],
        [300, 560, 400, 1.18],
      ],
    }),
  );
  const navStart = h0 + f(3.6);
  heroShots.push(
    shot(fps, {
      clip: "02-nav",
      from: 140,
      start: navStart,
      dur: f(3.0),
      cams: [
        [0, 760, 90, 1.75],
        [60, 860, 110, 1.7],
        [110, 900, 200, 1.5],
        [180, 900, 210, 1.45],
      ],
    }),
  );
  const scrollStart = navStart + f(3.0);
  // features band (wide) → jump-cut into the category hovers (Salons, then Canapés)
  heroShots.push(
    shot(fps, {
      clip: "03-scroll",
      from: Math.max(0, mark("03-scroll", "features", 102) - 22),
      start: scrollStart,
      dur: f(1.6),
      cams: [
        [0, 800, 450, 1.04],
        [96, 800, 470, 1.12],
      ],
    }),
    shot(fps, {
      clip: "03-scroll",
      from: mark("03-scroll", "categories", 222) + 28,
      start: scrollStart + f(1.6),
      dur: S.cards - (scrollStart + f(1.6)) + f(0.3),
      cams: [
        [0, 560, 540, 1.22],
        [70, 520, 560, 1.3],
        [120, 900, 460, 1.3],
        [200, 1000, 440, 1.36],
      ],
    }),
  );

  /* ---------- Cards: hover lift, image swap, swatches, promo, reel ---------- */
  const cardHover = mark("03-scroll", "cardHover", 600);
  const swatch = mark("03-scroll", "swatch", 700);
  const c0 = S.cards;
  const cardShot = shot(fps, {
    clip: "03-scroll",
    from: cardHover - 40,
    start: c0,
    dur: f(4.4),
    anchor: swatch + 5,
    cams: [
      [0, 420, 520, 1.25],
      [60, 330, 520, 1.5],
      [swatch - cardHover + 30, 360, 640, 1.6],
      [swatch - cardHover + 120, 520, 560, 1.3],
    ],
    hi: [{ rect: { x: 353, y: 721, w: 96, h: 33 }, from: swatch - 40, to: swatch + 70, radius: 15 }],
  });
  const promo = mark("03-scroll", "promo", 1000);
  const play = mark("03-scroll", "playVideo", 1200);
  const promoShot = shot(fps, {
    clip: "03-scroll",
    from: promo - 20,
    start: c0 + f(4.4),
    dur: f(1.6),
    cams: [
      [0, 800, 420, 1.1],
      [90, 760, 440, 1.2],
    ],
  });
  const reelShot = shot(fps, {
    clip: "03-scroll",
    from: play - 50,
    start: c0 + f(6.0),
    dur: S.studio - (c0 + f(6.0)) + f(0.4),
    anchor: play,
    cams: [
      [0, 800, 470, 1.15],
      [80, 800, 450, 1.05],
    ],
  });

  /* ---------- Studio 3D (hero moment) ---------- */
  const s0 = S.studio;
  const olive = mark("04-product", "olive", 120);
  const prodShot = shot(fps, {
    clip: "04-product",
    from: olive - 45,
    start: s0,
    dur: f(2.0),
    anchor: olive,
    cams: [
      [0, 820, 480, 1.25],
      [40, 1100, 560, 1.45],
      [110, 900, 470, 1.2],
    ],
    hi: [{ rect: { x: 905, y: 512, w: 404, h: 110 }, from: olive - 40, to: olive + 50, radius: 24 }],
  });
  const drag = mark("05-studio", "drag", 42);
  const angles = mark("05-studio", "angles", 301);
  const lighting = mark("05-studio", "lighting", 680);
  const exploded = mark("05-studio", "exploded", 880);
  // clicks: angles 3/4, Face, 180°, Dessus → then back to 3/4 → Jour, Soleil, Soir → Éclaté (+ orbit)
  const c180 = clickAfter("05-studio", "angles", 2, angles + 181);
  const cDessus = clickAfter("05-studio", "angles", 3, angles + 258);
  const cSoleil = clickAfter("05-studio", "lighting", 1, lighting + 80);
  const cSoir = clickAfter("05-studio", "lighting", 2, lighting + 160);
  const cExpl = clickAfter("05-studio", "exploded", 0, exploded + 30);
  // viewer (after the 96px scroll): x 155–810, y 162–730; toolbar row at y≈784
  const vx = 482;
  const vy = 446;
  const dragShot = shot(fps, {
    clip: "05-studio",
    from: drag,
    start: s0 + f(2.0),
    dur: f(2.4),
    cams: [
      [0, vx + 110, vy, 1.2],
      [140, vx, vy, 1.4],
    ],
  });
  const angShot = shot(fps, {
    clip: "05-studio",
    from: c180 - 34,
    start: s0 + f(4.4),
    dur: f(2.2),
    anchor: c180,
    cams: [
      [0, vx, vy + 90, 1.35],
      [130, vx - 10, vy + 70, 1.42],
    ],
    hi: [{ rect: { x: 338, y: 769, w: 182, h: 30 }, from: c180 - 22, to: cDessus + 30, radius: 15 }],
  });
  const lightShot = shot(fps, {
    clip: "05-studio",
    from: cSoleil - 30,
    start: s0 + f(6.6),
    dur: f(2.2),
    anchor: cSoleil,
    cams: [
      [0, vx + 40, vy + 90, 1.38],
      [130, vx, vy + 40, 1.3],
    ],
    hi: [{ rect: { x: 566, y: 769, w: 94, h: 30 }, from: cSoleil - 20, to: cSoir + 40, radius: 15 }],
  });
  const explShot = shot(fps, {
    clip: "05-studio",
    from: cExpl - 18,
    start: s0 + f(8.8),
    dur: S.checkout - (s0 + f(8.8)) + f(0.4),
    anchor: cExpl,
    cams: [
      [0, vx, vy + 40, 1.3],
      [90, vx, vy + 10, 1.5],
      [200, vx, vy, 1.58],
    ],
  });

  /* ---------- Cart → checkout → COD → WhatsApp ---------- */
  const k0 = S.checkout;
  const add = mark("06-cart", "add", 60);
  const plus = mark("06-cart", "plus", 200);
  const cartShot = shot(fps, {
    clip: "06-cart",
    from: add - 14,
    start: k0,
    dur: f(3.0),
    anchor: add,
    cams: [
      [0, 1120, 520, 1.35],
      [40, 1250, 330, 1.2],
      [85, 1300, 270, 1.6],
      [180, 1300, 270, 1.62],
    ],
  });
  void plus;
  const typeName = mark("07-checkout", "typeName", 60);
  const typeShot = shot(fps, {
    clip: "07-checkout",
    from: typeName - 6,
    start: k0 + f(3.0),
    dur: f(1.8),
    cams: [
      [0, 520, 330, 1.75],
      [108, 560, 335, 1.8],
    ],
  });
  const cod = mark("07b-cod", "cod", 100);
  const codShot = shot(fps, {
    clip: "07b-cod",
    from: cod - 6,
    start: k0 + f(4.8),
    dur: f(1.4),
    anchor: cod + 42,
    cams: [
      [0, 600, 470, 1.3],
      [70, 560, 480, 1.5],
    ],
  });
  const press = mark("08-whatsapp", "press", 120);
  const waShot = shot(fps, {
    clip: "08-whatsapp",
    from: press - 40,
    start: k0 + f(6.2),
    dur: S.suivi - (k0 + f(6.2)) + f(0.3),
    anchor: press,
    cams: [
      [0, 1160, 700, 1.4],
      [60, 1160, 740, 1.6],
    ],
    hi: [{ rect: { x: 907, y: 777, w: 505, h: 58 }, from: press - 34, to: press + 60, radius: 26 }],
  });

  /* ---------- Suivi ---------- */
  const submit = mark("09-suivi", "submit", 200);
  const suiviShot = shot(fps, {
    clip: "09-suivi",
    from: submit - 30,
    start: S.suivi,
    dur: S.rtl - S.suivi + f(0.4),
    anchor: submit,
    cams: [
      [0, 800, 330, 1.3],
      [60, 800, 450, 1.05],
      [200, 800, 480, 1.2],
    ],
  });

  /* ---------- RTL flip: FR frozen on the last frame, AR revealed through an arch ---------- */
  const rclick = mark("10-rtl", "click", 99);
  const flip = rclick + 5; // first frame rendered in Arabic
  const rtlA = shot(fps, {
    clip: "10-rtl",
    from: rclick - 80,
    start: S.rtl,
    dur: f(1.6),
    anchor: rclick,
    hold: flip - 1,
    cams: [
      [0, 980, 230, 1.35],
      [70, 1110, 170, 1.6],
    ],
  });
  const rtlStartB = rtlA.start + Math.round((flip - rtlA.from) / (60 / fps));
  rtlA.dur = rtlStartB - rtlA.start;
  const rtlB = shot(fps, {
    clip: "10-rtl",
    from: flip,
    start: rtlStartB,
    dur: S.mobile - rtlStartB + f(0.6),
    hold: clip("10-rtl").frames - 1,
    enter: { type: "arch", frames: f(0.9) },
    cams: [
      [0, 800, 330, 1.3],
      [110, 800, 450, 1.02],
    ],
  });

  const scenes: Scene16[] = [
    { id: "intro", start: S.intro, end: S.hook, shots: [], caps: [] },
    { id: "hook", start: S.hook, end: S.hero, shots: [], caps: [], enter: "leak", enterFrames: f(0.8) },
    {
      id: "hero",
      start: S.hero,
      end: S.cards,
      shots: heroShots,
      caps: [
        cap("L'expérience", "Un design premium\nqui *inspire confiance*", h0 + f(0.9), h0 + f(3.4)),
        cap("Navigation", "Chaque pièce,\n*mise en scène*", scrollStart + f(0.5), S.cards - f(0.4), "br"),
      ],
      enter: "blurzoom",
      enterFrames: f(0.9),
    },
    {
      id: "cards",
      start: S.cards,
      end: S.studio,
      shots: [cardShot, promoShot, reelShot],
      caps: [cap("Catalogue", "Variantes, promos, badges —\n*tout est clair*", c0 + f(0.6), c0 + f(5.6), "br")],
      enter: "whip",
      enterFrames: f(0.5),
    },
    {
      id: "studio",
      start: S.studio,
      end: S.checkout,
      shots: [prodShot, dragShot, angShot, lightShot, explShot],
      caps: [
        cap("Studio 3D", "Studio 3D *360°*", s0 + f(2.3), s0 + f(5.6), "br"),
        cap("Studio 3D", "Le client tourne\n*autour du produit*", s0 + f(6.0), S.checkout - f(0.5), "br"),
      ],
      enter: "match",
      enterFrames: f(0.7),
    },
    {
      id: "checkout",
      start: S.checkout,
      end: S.suivi,
      shots: [cartShot, typeShot, codShot, waShot],
      caps: [cap("Commande", "Commande en une page,\n*paiement à la livraison*", k0 + f(2.7), S.suivi - f(0.4), "bl")],
      enter: "blurzoom",
      enterFrames: f(0.8),
    },
    {
      id: "suivi",
      start: S.suivi,
      end: S.rtl,
      shots: [suiviShot],
      caps: [cap("Après-vente", "Vos clients *suivent*\nleur commande", S.suivi + f(0.4), S.rtl - f(0.3), "bl")],
      enter: "whipV",
      enterFrames: f(0.5),
    },
    {
      id: "rtl",
      start: S.rtl,
      end: S.mobile,
      shots: [rtlA, rtlB],
      caps: [cap("Bilingue", "Français & *العربية*,\nRTL natif", S.rtl + f(1.9), S.mobile - f(0.3), "bl")],
      enter: "whip",
      enterFrames: f(1.0),
    },
    {
      id: "mobile",
      start: S.mobile,
      end: S.features,
      shots: [],
      caps: [],
      enter: "zoomout",
      enterFrames: f(0.9),
    },
    { id: "features", start: S.features, end: S.outro, shots: [], caps: [], enter: "leak", enterFrames: f(0.8) },
    { id: "outro", start: S.outro, end: S.end, shots: [], caps: [], enter: "blurzoom", enterFrames: f(0.9) },
  ];
  return { scenes, total: S.end, S };
}
