import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import { SESSION_COOKIE, verifySession } from "./session";

export const getAdmin = cache(async () => {
  await ensureDbReady();
  const c = await cookies();
  const session = await verifySession(c.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const admin = await db.query.admins.findFirst({
    where: eq(schema.admins.id, Number(session.sub)),
    columns: { id: true, name: true, email: true },
  });
  return admin ?? null;
});

/** Use in every admin page and server action. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
