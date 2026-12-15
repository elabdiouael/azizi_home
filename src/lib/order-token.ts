import { createHmac, timingSafeEqual } from "node:crypto";

const key = () => process.env.AUTH_SECRET || "dev-only-insecure-secret-change-me-please";

/** Short signature so only the buyer can open their confirmation page. */
export function signOrderToken(number: string) {
  return createHmac("sha256", key()).update(`order:${number}`).digest("base64url").slice(0, 22);
}

export function verifyOrderToken(number: string, token: string | undefined) {
  if (!token) return false;
  const a = Buffer.from(signOrderToken(number));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
