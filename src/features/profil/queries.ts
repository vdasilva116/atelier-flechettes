import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { requireUser } from "@/lib/session";
import { profile } from "./schema";

/** Lectures. Toujours filtrer par l'utilisateur connecté. */
export async function getMyProfile() {
  const me = await requireUser();
  const [row] = await db
    .select({
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      bio: profile.bio,
      city: profile.city,
      phone: profile.phone,
      website: profile.website,
    })
    .from(user)
    .leftJoin(profile, eq(profile.userId, user.id))
    .where(eq(user.id, me.id));
  return row;
}

export type MyProfile = NonNullable<Awaited<ReturnType<typeof getMyProfile>>>;
