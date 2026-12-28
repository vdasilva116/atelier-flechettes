import Link from "next/link";
import { play } from "../engine";
import type { DartGame } from "../schema";

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export function GameHistory({ games }: { games: DartGame[] }) {
  if (games.length === 0) {
    return (
      <p className="text-ink-muted text-sm">Aucune partie pour l’instant. À toi de lancer !</p>
    );
  }

  return (
    <ul className="space-y-2">
      {games.map((g) => {
        const state = play(g, g.darts);
        const finished = g.winner !== null;
        const medal = (i: number) => ["🥇 ", "🥈 ", "🥉 "][state.ranking.indexOf(i)] ?? "";
        return (
          <li key={g.id}>
            <Link
              href={`/flechettes/partie/${g.id}`}
              className="border-line bg-surface-raised hover:border-accent flex items-center justify-between gap-4 rounded-md border px-4 py-3 transition"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold break-words">
                  {g.players.map((name, i) => (
                    <span key={i}>
                      {i > 0 && <span className="text-ink-muted font-normal"> · </span>}
                      <span className={g.winner === i ? "text-accent" : ""}>
                        {medal(i)}
                        {name}
                      </span>
                    </span>
                  ))}
                </p>
                <p className="text-ink-muted text-xs">
                  {dateFormat.format(g.createdAt)} · {g.startScore}
                  {g.doubleOut ? " · double" : ""} · {state.turns.length} volées
                </p>
              </div>
              {finished ? (
                <span className="text-ink-muted shrink-0 text-xs">Terminée</span>
              ) : (
                <span className="bg-accent-soft text-accent shrink-0 rounded-sm px-2 py-1 text-xs font-semibold">
                  Reprendre
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
