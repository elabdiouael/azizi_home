"use server";

import { getProductsByIds } from "@/lib/data";
import { toCard } from "@/lib/card";

export async function fetchCards(ids: number[]) {
  const clean = ids.filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);
  const rows = await getProductsByIds(clean);
  return rows.map(toCard);
}
