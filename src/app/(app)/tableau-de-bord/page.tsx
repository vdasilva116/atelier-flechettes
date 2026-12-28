import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { getMyProfile } from "@/features/profil/queries";
import { ProfileForm } from "@/features/profil/components/profile-form";
import { ProfileSummary } from "@/features/profil/components/profile-summary";
import { Card } from "@/components/ui";
import { SignOutButton } from "@/components/sign-out-button";

export const metadata = { title: "Tableau de bord" };

export default function Page() {
  return (
    <div className="space-y-8">
      <Suspense fallback={<h1 className="text-3xl font-semibold">Bonjour</h1>}>
        <Greeting />
      </Suspense>

      <Suspense fallback={<p className="text-ink-muted text-sm">Chargement du profil…</p>}>
        <Profile />
      </Suspense>

      {/* L'en-tête n'a pas la place sur téléphone : la déconnexion est ici. */}
      <div className="border-line bg-surface-raised flex h-12 items-center justify-center rounded-md border font-semibold sm:hidden">
        <SignOutButton />
      </div>
    </div>
  );
}

async function Greeting() {
  const user = await requireUser();
  return <h1 className="text-3xl font-semibold">Bonjour {user.name}</h1>;
}

async function Profile() {
  const profile = await getMyProfile();
  if (!profile) return null;
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <Card className="h-fit">
        <ProfileSummary profile={profile} />
      </Card>
      <Card>
        <h2 className="text-xl font-semibold">Mon profil</h2>
        <p className="text-ink-muted mt-1 mb-6 text-sm">
          Complète ou modifie tes informations à tout moment.
        </p>
        <ProfileForm profile={profile} />
      </Card>
    </div>
  );
}
