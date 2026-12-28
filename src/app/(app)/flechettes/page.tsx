import { Suspense } from "react";
import { Card } from "@/components/ui";
import { getLastPlayers, getMyGames } from "@/features/flechettes/queries";
import { NewGameForm } from "@/features/flechettes/components/new-game-form";
import { GameHistory } from "@/features/flechettes/components/game-history";

export const metadata = { title: "Fléchettes" };

export default function Page() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <Card>
        <h1 className="text-3xl font-semibold">Nouvelle partie</h1>
        <p className="text-ink-muted mt-1 mb-6 text-sm">
          Choisis les joueurs et le mode, puis touche la cible à chaque fléchette.
        </p>
        <Suspense fallback={<p className="text-ink-muted text-sm">Chargement…</p>}>
          <Form />
        </Suspense>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Historique</h2>
        <Suspense fallback={<p className="text-ink-muted text-sm">Chargement…</p>}>
          <History />
        </Suspense>
      </section>
    </div>
  );
}

async function Form() {
  return <NewGameForm lastPlayers={await getLastPlayers()} />;
}

async function History() {
  return <GameHistory games={await getMyGames()} />;
}
