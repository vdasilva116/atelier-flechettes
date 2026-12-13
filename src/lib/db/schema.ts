/**
 * Point d'entrée unique du schéma de la base.
 * Chaque fonctionnalité déclare ses tables dans src/features/<nom>/schema.ts
 * et on les ré-exporte ici pour que Drizzle les voie toutes.
 */
export * from "./auth-schema";
export * from "@/features/profil/schema";
export * from "@/features/flechettes/schema";
