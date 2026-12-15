"use server";

import { cookies } from "next/headers";

export async function setLang(lang: "fr" | "ar") {
  const c = await cookies();
  c.set("lang", lang === "ar" ? "ar" : "fr", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
