import { cookies } from "next/headers";
import { cache } from "react";
import { dictionaries, type Lang } from "./i18n";

export const getLang = cache(async (): Promise<Lang> => {
  const c = await cookies();
  return c.get("lang")?.value === "ar" ? "ar" : "fr";
});

export async function getDict() {
  const lang = await getLang();
  return { lang, dict: dictionaries[lang] };
}
