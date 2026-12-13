"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { play } from "./engine";
import { dartGame } from "./schema";
import { dartsInput, newGameInput, type NewGameInput } from "./validation";

/**
 * Écritures (Server Actions). Chaque action revérifie l'utilisateur :
 * on ne fait jamais confiance à ce qui vient du navigateur.
 */

export async function createGame(input: NewGameInput): Promise<{ error?: string }> {
  const me = await requireUser();
  const parsed = newGameInput.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const [game] = await db
    .insert(dartGame)
    .values({ userId: me.id, ...parsed.data })
    .returning({ id: dartGame.id });

  revalidatePath("/flechettes");
  redirect(`/flechettes/partie/${game.id}`);
}

/** Enregistre la liste complète des fléchettes ; le serveur recalcule le gagnant. */
export async function saveDarts(gameId: string, darts: unknown): Promise<{ error?: string }> {
  const me = await requireUser();
  const parsed = dartsInput.safeParse(darts);
  if (!parsed.success) return { error: "Fléchettes invalides" };

  const where = and(eq(dartGame.id, gameId), eq(dartGame.userId, me.id));
  const [game] = await db.select().from(dartGame).where(where);
  if (!game) return { error: "Partie introuvable" };

  const { winner } = play(game, parsed.data);
  await db
    .update(dartGame)
    .set({
      darts: parsed.data,
      winner,
      finishedAt: winner === null ? null : (game.finishedAt ?? new Date()),
    })
    .where(where);

  revalidatePath("/flechettes");
  return {};
}

export async function deleteGame(gameId: string) {
  const me = await requireUser();
  await db.delete(dartGame).where(and(eq(dartGame.id, gameId), eq(dartGame.userId, me.id)));
  revalidatePath("/flechettes");
  redirect("/flechettes");
}
