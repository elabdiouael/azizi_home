/** 9:16 cut (~30 s @ 30 fps): phone footage leads, desktop shown in a tilted browser. */
import { mark } from "./lib/clips";
import { shot, type SceneEdl } from "./lib/edl";
import { snap } from "./lib/timing";

export type Scene9 = SceneEdl & { kind: "intro" | "phone" | "browser" | "outro"; phone?: string };

export function buildEdl9(fps: number) {
  const f = (s: number) => Math.round(s * fps);
  const T = {
    intro: 0,
    phone: f(snap(2.4)),
    studio: f(snap(9.6)),
    cart: f(snap(16.8)),
    rtl: f(snap(21.6, false)),
    outro: f(snap(25.2, false)),
    end: f(snap(30.0, false)),
  };
  const frScroll = mark("11-mobile-fr", "scroll", 84);
  const frAdd = mark("11-mobile-fr", "add", 336);
  const drag = mark("05-studio", "drag", 40);
  const exploded = mark("05-studio", "exploded", 860);
  const vx = 482;
  const vy = 446;
  const scenes: Scene9[] = [
    { id: "intro", kind: "intro", start: T.intro, end: T.phone, shots: [], caps: [] },
    {
      id: "phone",
      kind: "phone",
      start: T.phone,
      end: T.studio,
      shots: [shot(fps, { clip: "11-mobile-fr", from: Math.max(0, frScroll - 70), start: T.phone, dur: T.studio - T.phone + 10 })],
      caps: [{ eyebrow: "Mobile", title: "Une expérience\n*d'application*", start: T.phone + f(0.5), end: T.studio - f(0.3) }],
    },
    {
      id: "studio",
      kind: "browser",
      start: T.studio,
      end: T.cart,
      shots: [
        shot(fps, { clip: "05-studio", from: drag, start: T.studio, dur: f(3.8), cams: [[0, vx + 60, vy, 1.45], [200, vx, vy, 1.6]] }),
        shot(fps, { clip: "05-studio", from: exploded + 10, start: T.studio + f(3.8), dur: T.cart - T.studio - f(3.8) + 10, anchor: exploded + 30, cams: [[0, vx, vy, 1.45], [100, vx, vy - 20, 1.65]] }),
      ],
      caps: [
        { eyebrow: "Studio 3D", title: "Studio 3D *360°*", start: T.studio + f(0.4), end: T.studio + f(3.6) },
        { eyebrow: "Studio 3D", title: "Le client tourne\n*autour du produit*", start: T.studio + f(3.9), end: T.cart - f(0.3) },
      ],
    },
    {
      id: "cart",
      kind: "phone",
      start: T.cart,
      end: T.rtl,
      shots: [shot(fps, { clip: "11-mobile-fr", from: frAdd - 40, start: T.cart, dur: T.rtl - T.cart + 10, anchor: frAdd })],
      caps: [{ eyebrow: "Commande", title: "Panier & commande\n*en un geste*", start: T.cart + f(0.4), end: T.rtl - f(0.3) }],
    },
    {
      id: "rtl",
      kind: "phone",
      start: T.rtl,
      end: T.outro,
      shots: [shot(fps, { clip: "11-mobile-ar", from: 0, start: T.rtl, dur: T.outro - T.rtl + 10 })],
      caps: [{ eyebrow: "Bilingue", title: "Français\n& *العربية*", start: T.rtl + f(0.4), end: T.outro - f(0.3) }],
    },
    { id: "outro", kind: "outro", start: T.outro, end: T.end, shots: [], caps: [] },
  ];
  return { scenes, total: T.end };
}
