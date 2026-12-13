import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { NavLink } from "@/components/nav-link";
import { SignOutButton } from "@/components/sign-out-button";

export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-4 text-sm">
        <Link href="/connexion" className="text-ink-muted hover:text-ink">
          Connexion
        </Link>
        <Link
          href="/inscription"
          className="bg-accent text-accent-ink rounded-md px-4 py-2 font-semibold hover:brightness-110"
        >
          Créer un compte
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <NavLink href="/flechettes">Parties</NavLink>
      <NavLink href="/tableau-de-bord">{user.name}</NavLink>
      <SignOutButton />
    </div>
  );
}
