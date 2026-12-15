import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "azizi_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") {
    console.warn("[auth] AUTH_SECRET is not set — using an insecure fallback. Set it in production!");
  }
  return new TextEncoder().encode(s || "dev-only-insecure-secret-change-me-please");
}

export type SessionPayload = { sub: string; name: string; email: string };

export async function signSession(p: SessionPayload) {
  return new SignJWT({ name: p.name, email: p.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export async function verifySession(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return {
      sub: String(payload.sub),
      name: String(payload.name ?? ""),
      email: String(payload.email ?? ""),
    };
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = MAX_AGE;
