import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { resolveDatabaseAuthToken, resolveDatabaseUrl } from "../lib/runtime-config";

function prepareClientUrl(initialUrl: string): string {
  if (!initialUrl.startsWith("file:")) return initialUrl;

  const filePath = initialUrl.slice("file:".length);
  const dir = path.dirname(filePath);
  if (dir && dir !== ".") {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      return initialUrl;
    } catch {
      // Read-only deployment filesystem (e.g., Vercel /var/task): fall back to /tmp
      try {
        if (!fs.existsSync("/tmp")) fs.mkdirSync("/tmp", { recursive: true });
        return "file:/tmp/azizi.db";
      } catch {
        return ":memory:";
      }
    }
  }
  return initialUrl;
}

const resolvedUrl = prepareClientUrl(resolveDatabaseUrl(process.env));

const globalForDb = globalThis as unknown as { __libsql?: Client; __libsqlUrl?: string };

const client =
  globalForDb.__libsql ??
  createClient({
    url: resolvedUrl,
    authToken: resolveDatabaseAuthToken(process.env),
  });

globalForDb.__libsql = client;
globalForDb.__libsqlUrl = resolvedUrl;

export const db = drizzle(client, { schema });
export { client, resolvedUrl as databaseUrl, schema };
