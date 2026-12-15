export function formatPrice(value: number, lang: "fr" | "ar" = "fr") {
  const n = new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 })
    .format(value)
    .replace(/ | /g, " ");
  return lang === "ar" ? `${n} درهم` : `${n} DH`;
}

export function formatDate(d: Date | number, withTime = false) {
  const date = typeof d === "number" ? new Date(d) : d;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function discountPercent(price: number, compareAt?: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

/** Normalise a Moroccan phone number: returns digits, or null if invalid. */
export function normalizePhone(input: string) {
  let d = input.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("212")) d = "0" + d.slice(3);
  if (/^0[5-7]\d{8}$/.test(d)) return d;
  if (/^\d{8,15}$/.test(d)) return d; // international fallback
  return null;
}

export function isPast(d: Date | null | undefined) {
  return !!d && d.getTime() < Date.now();
}
