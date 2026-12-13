import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Couche d'accès à la session (le « Data Access Layer » recommandé par Next).
 * Toujours vérifier l'utilisateur ici, au plus près des données :
 * le proxy ne fait qu'une redirection rapide, ce n'est pas une sécurité.
 */

/** Renvoie l'utilisateur connecté, ou null. Mis en cache pour la durée de la requête. */
export const getCurrentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, image } = session.user;
  return { id, name, email, image };
});

/** Renvoie l'utilisateur connecté ou redirige vers la page de connexion. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  return user;
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
