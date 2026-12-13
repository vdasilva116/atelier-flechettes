"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { requireUser } from "@/lib/session";
import { profile } from "./schema";
import { profileInput } from "./validation";

/**
 * Écritures (Server Actions). Chaque action revérifie l'utilisateur :
 * on ne fait jamais confiance à ce qui vient du navigateur.
 */

export type ActionState = { error?: string; saved?: boolean } | undefined;

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = profileInput.safeParse({
    name: formData.get("name") ?? "",
    bio: formData.get("bio") ?? "",
    city: formData.get("city") ?? "",
    phone: formData.get("phone") ?? "",
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { name, ...details } = parsed.data;
  await db.transaction(async (tx) => {
    await tx.update(user).set({ name }).where(eq(user.id, me.id));
    await tx
      .insert(profile)
      .values({ userId: me.id, ...details })
      .onConflictDoUpdate({ target: profile.userId, set: details });
  });

  // Le nom apparaît aussi dans l'en-tête : on rafraîchit toute la mise en page.
  revalidatePath("/", "layout");
  return { saved: true };
}
