import "server-only";
import { z } from "zod";

/**
 * Variables d'environnement validées au démarrage du serveur.
 * Si une variable manque, l'appli plante tout de suite avec un message clair
 * au lieu d'échouer plus tard de façon mystérieuse.
 */

// Une variable vide ("") est traitée comme absente.
const optional = <T extends z.ZodType>(s: T) =>
  z.preprocess((v) => (v === "" ? undefined : v), s.optional());

const schema = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32, "Génère-le avec : openssl rand -base64 32"),
  BETTER_AUTH_URL: optional(z.string().url()),
  GITHUB_CLIENT_ID: optional(z.string()),
  GITHUB_CLIENT_SECRET: optional(z.string()),
});

// Pendant `next build` (CI, Vercel), les secrets ne sont pas toujours disponibles.
// On ne bloque pas le build : la vraie validation a lieu au démarrage du serveur.
const isBuild = process.env.NEXT_PHASE === "phase-production-build";

const buildPlaceholders = {
  DATABASE_URL: "postgres://build:build@localhost:5432/build",
  BETTER_AUTH_SECRET: "build-time-placeholder-secret-not-used-at-runtime",
};

function loadEnv(): z.infer<typeof schema> {
  const parsed = schema.safeParse(process.env);
  if (parsed.success) return parsed.data;

  if (isBuild) {
    console.warn("⚠️  Variables d'environnement absentes au build, valeurs factices utilisées.");
    return schema.parse({ ...process.env, ...buildPlaceholders, BETTER_AUTH_URL: undefined });
  }

  console.error("❌ Variables d'environnement invalides :", z.prettifyError(parsed.error));
  throw new Error("Variables d'environnement invalides, voir .env.example");
}

export const env = loadEnv();
