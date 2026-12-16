import path from "node:path";

export type RuntimeEnv = Record<string, string | undefined>;

const REMOTE_DB_SCHEME = /^(libsql|https?|wss?):\/\//i;

export function isReadOnlyServerless(env: RuntimeEnv = process.env): boolean {
  return (
    env.VERCEL === "1" ||
    Boolean(env.VERCEL_ENV) ||
    Boolean(env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(env.NETLIFY)
  );
}

/**
 * Resolves a safe libSQL / SQLite connection URL for both local development
 * and read-only serverless hosts like Vercel.
 *
 * On Vercel, `/var/task` is read-only and `/data` is gitignored, so any missing
 * or relative `file:` URL is redirected to writable `file:/tmp/azizi.db`.
 */
export function resolveDatabaseUrl(env: RuntimeEnv = process.env): string {
  const raw = (
    env.DATABASE_URL ||
    env.TURSO_DATABASE_URL ||
    env.STORAGE_TURSO_DATABASE_URL
  )?.trim();

  if (raw) {
    if (REMOTE_DB_SCHEME.test(raw) || raw === ":memory:") return raw;

    if (raw.startsWith("file:")) {
      const filePath = raw.slice("file:".length);
      if (isReadOnlyServerless(env) && !filePath.startsWith("/tmp/")) {
        return "file:/tmp/azizi.db";
      }
      return raw;
    }

    return raw;
  }

  return isReadOnlyServerless(env) ? "file:/tmp/azizi.db" : "file:./data/azizi.db";
}

export function resolveDatabaseAuthToken(env: RuntimeEnv = process.env): string | undefined {
  const raw = (
    env.DATABASE_AUTH_TOKEN ||
    env.TURSO_AUTH_TOKEN ||
    env.STORAGE_TURSO_AUTH_TOKEN
  )?.trim();
  return raw || undefined;
}

/**
 * Normalizes the public site URL so `new URL(...)` in Next.js metadata,
 * sitemap, and robots can never throw `TypeError: Invalid URL` on Vercel.
 */
export function resolveSiteUrl(env: RuntimeEnv = process.env): string {
  const candidates = [
    env.NEXT_PUBLIC_SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.VERCEL_URL,
  ];

  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withProtocol);
      return parsed.origin;
    } catch {
      // Try next candidate
    }
  }

  return "http://localhost:3000";
}

export function resolveMetadataBase(env: RuntimeEnv = process.env): URL {
  return new URL(resolveSiteUrl(env));
}

export function resolveUploadDir(env: RuntimeEnv = process.env, cwd = process.cwd()): string {
  const custom = env.UPLOAD_DIR?.trim();
  if (custom) return path.resolve(custom);
  if (isReadOnlyServerless(env)) return "/tmp/azizi-uploads";
  return path.join(cwd, "uploads");
}
