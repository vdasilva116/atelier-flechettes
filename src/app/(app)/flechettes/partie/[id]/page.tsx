import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getMyGame } from "@/features/flechettes/queries";
import { GamePlay } from "@/features/flechettes/components/game-play";

export const metadata = { title: "Partie" };

export default function Page({ params }: PageProps<"/flechettes/partie/[id]">) {
  return (
    <div className="space-y-4">
      <Link href="/flechettes" className="text-ink-muted hover:text-ink text-sm">
        ← Parties
      </Link>
      <Suspense fallback={<p className="text-ink-muted text-sm">Chargement de la partie…</p>}>
        <Game params={params} />
      </Suspense>
    </div>
  );
}

async function Game({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const game = await getMyGame(id);
  if (!game) notFound();
  const { players, startScore, doubleOut } = game;
  return (
    <GamePlay
      key={game.id}
      id={game.id}
      config={{ players, startScore, doubleOut }}
      initialDarts={game.darts}
    />
  );
}
