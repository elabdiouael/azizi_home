import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { sql } from "drizzle-orm";
import * as schema from "../db/schema";
import { bootstrapDatabase } from "../db/bootstrap";
import {
  isReadOnlyServerless,
  resolveDatabaseAuthToken,
  resolveDatabaseUrl,
  resolveMetadataBase,
  resolveSiteUrl,
  resolveUploadDir,
} from "./runtime-config";

test("resolveDatabaseUrl and resolveDatabaseAuthToken support local, Vercel /tmp, and Turso integration vars", () => {
  assert.equal(resolveDatabaseUrl({}), "file:./data/azizi.db");
  assert.equal(resolveDatabaseUrl({ VERCEL: "1" }), "file:/tmp/azizi.db");
  assert.equal(resolveDatabaseUrl({ VERCEL_ENV: "production" }), "file:/tmp/azizi.db");
  assert.equal(
    resolveDatabaseUrl({ VERCEL: "1", DATABASE_URL: "file:./data/azizi.db" }),
    "file:/tmp/azizi.db",
  );
  assert.equal(
    resolveDatabaseUrl({ VERCEL: "1", DATABASE_URL: "file:/tmp/custom.db" }),
    "file:/tmp/custom.db",
  );
  assert.equal(
    resolveDatabaseUrl({ VERCEL: "1", DATABASE_URL: "libsql://azizi-org.turso.io" }),
    "libsql://azizi-org.turso.io",
  );
  assert.equal(
    resolveDatabaseUrl({ VERCEL: "1", TURSO_DATABASE_URL: "libsql://azizi-vercel.turso.io" }),
    "libsql://azizi-vercel.turso.io",
  );
  assert.equal(
    resolveDatabaseUrl({ VERCEL: "1", STORAGE_TURSO_DATABASE_URL: "libsql://azizi-storage.turso.io" }),
    "libsql://azizi-storage.turso.io",
  );
  assert.equal(resolveDatabaseAuthToken({ TURSO_AUTH_TOKEN: "tok-123" }), "tok-123");
  assert.equal(resolveDatabaseAuthToken({ STORAGE_TURSO_AUTH_TOKEN: "tok-456" }), "tok-456");
  assert.equal(resolveDatabaseAuthToken({ DATABASE_AUTH_TOKEN: "tok-primary", TURSO_AUTH_TOKEN: "tok-2" }), "tok-primary");
  assert.equal(resolveDatabaseAuthToken({}), undefined);
  assert.equal(isReadOnlyServerless({ VERCEL: "1" }), true);
  assert.equal(isReadOnlyServerless({}), false);
});

test("resolveSiteUrl and resolveMetadataBase never throw on bare or invalid hosts", () => {
  assert.equal(resolveSiteUrl({}), "http://localhost:3000");
  assert.equal(
    resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "azizi-home-2yzk.vercel.app" }),
    "https://azizi-home-2yzk.vercel.app",
  );
  assert.equal(
    resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://azizihome.ma/" }),
    "https://azizihome.ma",
  );
  assert.equal(
    resolveSiteUrl({ VERCEL_URL: "azizi-home-2yzk.vercel.app" }),
    "https://azizi-home-2yzk.vercel.app",
  );
  assert.equal(
    resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "not a valid url %%%" }),
    "http://localhost:3000",
  );
  assert.equal(
    resolveMetadataBase({ NEXT_PUBLIC_SITE_URL: "azizi-home-2yzk.vercel.app" }).origin,
    "https://azizi-home-2yzk.vercel.app",
  );
});

test("resolveUploadDir picks /tmp on Vercel and ./uploads locally", () => {
  assert.equal(resolveUploadDir({ VERCEL: "1" }, "/var/task"), "/tmp/azizi-uploads");
  assert.equal(resolveUploadDir({}, "/app/applet"), "/app/applet/uploads");
  assert.equal(resolveUploadDir({ UPLOAD_DIR: "/custom/uploads" }, "/app"), "/custom/uploads");
});

test("bootstrapDatabase creates schema and auto-seeds a fresh /tmp database (Vercel cold start)", async () => {
  const tmpFile = path.join(os.tmpdir(), `azizi-fresh-${Date.now()}-${Math.random().toString(16).slice(2)}.db`);
  const client = createClient({ url: `file:${tmpFile}` });
  const db = drizzle(client, { schema });

  try {
    await bootstrapDatabase(client, db);

    const [{ cats }] = await db.select({ cats: sql<number>`count(*)`.mapWith(Number) }).from(schema.categories);
    const [{ prods }] = await db.select({ prods: sql<number>`count(*)`.mapWith(Number) }).from(schema.products);
    const [{ admins }] = await db.select({ admins: sql<number>`count(*)`.mapWith(Number) }).from(schema.admins);
    const [sample] = await db.select().from(schema.products).limit(1);

    assert.equal(cats, 8);
    assert.equal(prods, 24);
    assert.equal(admins, 1);
    assert.ok(sample.videoUrl?.startsWith("/media/videos/"));
    assert.ok(sample.model3d);

    // Calling bootstrapDatabase a second time is idempotent
    await bootstrapDatabase(client, db);
    const [{ prodsAfter }] = await db.select({ prodsAfter: sql<number>`count(*)`.mapWith(Number) }).from(schema.products);
    assert.equal(prodsAfter, 24);
  } finally {
    client.close();
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
});

test("bootstrapDatabase upgrades a legacy 0000_init database missing video_url and model_3d", async () => {
  const tmpFile = path.join(os.tmpdir(), `azizi-legacy-${Date.now()}-${Math.random().toString(16).slice(2)}.db`);
  const client = createClient({ url: `file:${tmpFile}` });
  const db = drizzle(client, { schema });

  try {
    const initSql = fs.readFileSync(path.join(process.cwd(), "drizzle", "0000_init.sql"), "utf8");
    for (const stmt of initSql.split("--> statement-breakpoint")) {
      const cleaned = stmt.trim();
      if (cleaned) await client.execute(cleaned);
    }
    await client.execute(
      `INSERT INTO categories (name, slug) VALUES ('Salons marocains', 'salons-marocains')`,
    );
    await client.execute(
      `INSERT INTO products (name, slug, price, stock, category_id, images, colors)
       VALUES ('Salon marocain moderne Lina', 'salon-marocain-moderne-lina', 14900, 4, 1, '["/media/images/hero-salon.jpg"]', '["Caramel"]')`,
    );

    await bootstrapDatabase(client, db);

    const rows = await db.select().from(schema.products);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].slug, "salon-marocain-moderne-lina");
    assert.equal(rows[0].videoUrl, "/media/videos/salon-reel.mp4");
    assert.equal(rows[0].model3d, "salon");
    assert.equal(rows[0].model3dUrl, null);
    assert.deepEqual(rows[0].spinFrames, []);
  } finally {
    client.close();
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
});
