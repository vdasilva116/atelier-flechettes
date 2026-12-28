import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageLoading } from "@/components/ui";
import { getMyGame } from "@/features/flechettes/queries";
import { GamePlay } from "@/features/flechettes/components/game-play";

export const metadata = { title: "Partie" };

export default function Page({ params }: PageProps<"/flechettes/partie/[id]">) {
  return (
    <div className="space-y-4">
      <Link
        href="/flechettes"
        className="border-line bg-surface-raised hover:bg-surface-sunken inline-flex h-12 items-center gap-2 rounded-md border px-5 text-base font-semibold"
      >
        ← Retour aux parties
      </Link>
      <Suspense fallback={<PageLoading label="Chargement de la partie…" />}>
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
