"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Spinner } from "@/components/ui";
import { signOut } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  // Reste en chargement jusqu'à l'arrivée sur l'accueil.
  const [navigating, startNavigation] = useTransition();
  const pending = signingOut || navigating;

  return (
    <button
      className="text-ink-muted hover:text-ink inline-flex items-center gap-2 disabled:opacity-70"
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={async () => {
        setSigningOut(true);
        await signOut();
        setSigningOut(false);
        startNavigation(() => {
          router.push("/");
          router.refresh();
        });
      }}
    >
      {pending && <Spinner />}
      {pending ? "Déconnexion…" : "Déconnexion"}
    </button>
  );
}
