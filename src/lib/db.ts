import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let cachedSql: NeonQueryFunction<false, false> | null = null;

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

/**
 * Lazy initialization for Neon Postgres client so Next.js build never fails
 * when DATABASE_URL is not yet configured.
 */
export function getSql(): NeonQueryFunction<false, false> | null {
  if (!hasDatabaseUrl()) return null;
  if (!cachedSql) {
    cachedSql = neon(process.env.DATABASE_URL!);
  }
  return cachedSql;
}
