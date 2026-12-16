import { eq } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import { DEFAULT_SETTINGS, type StoreSettings } from "./settings-defaults";

export { DEFAULT_SETTINGS, type StoreSettings };

export const getSettings = cache(async (): Promise<StoreSettings> => {
  try {
    await ensureDbReady();
    const row = await db.query.settings.findFirst({
      where: eq(schema.settings.key, "store"),
    });
    return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<StoreSettings>) ?? {}) };
  } catch (err) {
    console.error("[settings] Falling back to DEFAULT_SETTINGS:", err);
    return DEFAULT_SETTINGS;
  }
});

export async function saveSettings(patch: Partial<StoreSettings>) {
  await ensureDbReady();
  const current = await getSettings();
  const value = { ...current, ...patch };
  await db
    .insert(schema.settings)
    .values({ key: "store", value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
  return value;
}

export function shippingFor(subtotal: number, s: StoreSettings) {
  if (subtotal <= 0) return 0;
  if (s.freeShippingThreshold > 0 && subtotal >= s.freeShippingThreshold) return 0;
  return s.shippingFee;
}

export function whatsappLink(number: string, text?: string) {
  const n = number.replace(/[^\d]/g, "");
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
