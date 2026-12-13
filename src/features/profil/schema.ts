import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "@/lib/db/auth-schema";

/**
 * Infos complémentaires du profil, une ligne par utilisateur.
 * Le nom et l'email restent dans la table `user` gérée par Better Auth.
 * Exemple de table liée à l'utilisateur connecté : copie ce fichier
 * pour tes propres fonctionnalités (scores, repas, courses…).
 */
export const profile = pgTable("profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  bio: text("bio"),
  city: text("city"),
  phone: text("phone"),
  website: text("website"),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Profile = typeof profile.$inferSelect;
