import { createAuthClient } from "better-auth/react";

/** Client d'authentification utilisable dans les composants "use client". */
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
