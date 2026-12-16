"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/lib/session";

// naive in-memory throttle against brute force (per server instance)
const attempts = new Map<string, { n: number; until: number }>();

export async function login(_: unknown, formData: FormData) {
  await ensureDbReady();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const key = email;
  const a = attempts.get(key);
  if (a && a.until > Date.now()) return { error: "Trop de tentatives. Réessayez dans quelques minutes." };

  const admin = email ? await db.query.admins.findFirst({ where: eq(schema.admins.email, email) }) : null;
  const ok = admin ? await bcrypt.compare(password, admin.passwordHash) : false;
  if (!admin || !ok) {
    const n = (a?.n ?? 0) + 1;
    attempts.set(key, { n, until: n >= 5 ? Date.now() + 5 * 60_000 : 0 });
    return { error: "E-mail ou mot de passe incorrect." };
  }
  attempts.delete(key);
  const token = await signSession({ sub: String(admin.id), name: admin.name, email: admin.email });
  const c = await cookies();
  c.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  const c = await cookies();
  c.delete(SESSION_COOKIE);
  redirect("/admin/login");
}
