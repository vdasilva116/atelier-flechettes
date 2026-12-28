import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { NavLink } from "@/components/nav-link";
import { SignOutButton } from "@/components/sign-out-button";

export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-4 text-sm whitespace-nowrap">
        <Link href="/connexion" className="text-ink-muted hover:text-ink">
          Connexion
        </Link>
        <Link
          href="/inscription"
          // Masqué sur téléphone : l'accueil a déjà le bouton « Commencer ».
          className="bg-accent text-accent-ink hidden rounded-md px-4 py-2 font-semibold hover:brightness-110 sm:inline-block"
        >
          Créer un compte
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-4 text-sm whitespace-nowrap">
      <NavLink href="/flechettes">Parties</NavLink>
      <span className="max-w-32 truncate">
        <NavLink href="/tableau-de-bord">{user.name}</NavLink>
      </span>
      {/* Sur téléphone, la déconnexion est sur la page profil. */}
      <span className="hidden sm:inline">
        <SignOutButton />
      </span>
    </div>
  );
}
