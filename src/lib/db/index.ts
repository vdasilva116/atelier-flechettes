import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

/**
 * Connexion unique à Postgres (Neon en prod, Docker en local).
 * On garde le client en global en dev pour éviter d'ouvrir
 * une nouvelle connexion à chaque rechargement à chaud.
 */
const globalForDb = globalThis as unknown as { client?: ReturnType<typeof postgres> };

const client =
  globalForDb.client ??
  postgres(env.DATABASE_URL, {
    prepare: false, // requis avec le pooler de Neon
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForDb.client = client;

export const db = drizzle(client, { schema });
