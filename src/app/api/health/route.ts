import { connection } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

/**
 * GET /api/health
 * Vérifie que l'appli et la base répondent.
 * Utilisé par la pipeline après chaque déploiement (smoke test).
 */
export async function GET() {
  await connection(); // toujours exécuté à la requête, jamais au build
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok", db: "ok" });
  } catch {
    return Response.json({ status: "error", db: "unreachable" }, { status: 503 });
  }
}
