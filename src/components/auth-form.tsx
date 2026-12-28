"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { signIn, signUp } from "@/lib/auth-client";
import { Button, Card, Input } from "@/components/ui";

export function AuthForm({ mode }: { mode: "connexion" | "inscription" }) {
  const router = useRouter();
  const redirectTo = useSearchParams().get("redirect") ?? "/flechettes";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const isSignUp = mode === "inscription";

  // onSubmit classique (et non `action`) : la touche Entrée envoie le formulaire
  // de façon fiable, et les champs ne sont pas vidés si la connexion échoue.
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setPending(true);
    setError(null);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    const { error } = isSignUp
      ? await signUp.email({ email, password, name: String(formData.get("name")) })
      : await signIn.email({ email, password });

    setPending(false);
    if (error) {
      setError(error.message ?? "Une erreur est survenue.");
      return;
    }
    // Next garde les pages déjà visitées en mémoire : sans ça, les identifiants
    // seraient encore là en revenant sur /connexion après une déconnexion.
    form.reset();
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <Card className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold">{isSignUp ? "Créer un compte" : "Se connecter"}</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        {isSignUp && <Input name="name" placeholder="Prénom" required autoComplete="name" />}
        <Input name="email" type="email" placeholder="Email" required autoComplete="email" />
        <Input
          name="password"
          type="password"
          placeholder="Mot de passe"
          minLength={8}
          required
          autoComplete={isSignUp ? "new-password" : "current-password"}
        />
        {error && <p className="text-danger text-sm">{error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Un instant…" : isSignUp ? "Créer mon compte" : "Me connecter"}
        </Button>
      </form>
      <p className="text-ink-muted mt-4 text-center text-sm">
        {isSignUp ? "Déjà inscrit ? " : "Pas encore de compte ? "}
        <Link href={isSignUp ? "/connexion" : "/inscription"} className="text-accent">
          {isSignUp ? "Se connecter" : "Créer un compte"}
        </Link>
      </p>
    </Card>
  );
}
