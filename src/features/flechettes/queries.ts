import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { dartGame } from "./schema";

/** Lectures. Toujours filtrer par l'utilisateur connecté. */

export async function getMyGames(limit = 50) {
  const me = await requireUser();
  return db
    .select()
    .from(dartGame)
    .where(eq(dartGame.userId, me.id))
    .orderBy(desc(dartGame.createdAt))
    .limit(limit);
}

export async function getMyGame(id: string) {
  const me = await requireUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [game] = await db
    .select()
    .from(dartGame)
    .where(and(eq(dartGame.id, id), eq(dartGame.userId, me.id)));
  return game ?? null;
}

/** Noms des joueurs de la dernière partie, pour pré-remplir la suivante. */
export async function getLastPlayers() {
  const [last] = await getMyGames(1);
  return last?.players ?? null;
}
