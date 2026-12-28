"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button, Card } from "@/components/ui";
import { createGame, deleteGame, saveDarts } from "../actions";
import { type Dart, type GameConfig, MISS, dartLabel, play, suggestCheckout } from "../engine";
import { Dartboard } from "./dartboard";

type Props = {
  id: string;
  config: GameConfig;
  initialDarts: Dart[];
};

type SaveStatus = "saved" | "saving" | "error";

export function GamePlay({ id, config, initialDarts }: Props) {
  const [darts, setDarts] = useState(initialDarts);
  const state = play(config, darts);
  const status = useAutoSave(id, darts);
  // Quand quelqu'un vient de finir, on fait une pause : continuer ou s'arrêter là.
  const [continuedAt, setContinuedAt] = useState<number | null>(null);
  const justFinished = !state.currentTurn && !!state.turns.at(-1)?.checkout;
  const paused = !state.over && justFinished && continuedAt !== darts.length;
  const finished = state.over || paused;

  const hit = (dart: Dart) => {
    if (finished) return;
    if ("vibrate" in navigator) navigator.vibrate?.(15);
    setDarts((prev) => [...prev, dart]);
  };
  const undo = () => setDarts((prev) => prev.slice(0, -1));

  const current = state.currentPlayer;
  const turnDarts = state.currentTurn?.darts ?? [];
  const checkout =
    !finished && state.scores[current] <= 170
      ? suggestCheckout(state.scores[current], 3 - turnDarts.length, config.doubleOut)
      : null;
  const lastTurn = state.currentTurn ? null : state.turns.at(-1);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="order-2 space-y-4 lg:order-1">
        {finished ? (
          <ResultCard
            config={config}
            ranking={state.ranking}
            over={state.over}
            onContinue={() => setContinuedAt(darts.length)}
          />
        ) : (
          <div className="border-line bg-surface-raised shadow-soft flex min-h-16 items-center justify-between gap-3 rounded-lg border px-4 py-3">
            <div>
              <p className="text-ink-muted text-xs tracking-wide uppercase">À toi de jouer</p>
              <p className="font-display text-2xl font-semibold">{config.players[current]}</p>
            </div>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`flex h-10 min-w-12 items-center justify-center rounded-sm px-2 text-sm font-semibold ${
                    turnDarts[i] ? "bg-accent text-accent-ink" : "bg-surface-sunken text-ink-muted"
                  }`}
                >
                  {turnDarts[i] ? dartLabel(turnDarts[i]) : "–"}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto max-w-[min(100%,34rem)]">
          <Dartboard onHit={hit} disabled={finished} highlight={darts.at(-1)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            className="h-14 text-base"
            onClick={() => hit(MISS)}
            disabled={finished}
          >
            Raté (0)
          </Button>
          <Button
            variant="secondary"
            className="h-14 text-base"
            onClick={undo}
            disabled={darts.length === 0}
          >
            ↶ Annuler
          </Button>
        </div>
      </div>

      <aside className="order-1 space-y-4 lg:order-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-muted">
            {config.startScore} · {config.doubleOut ? "finir sur un double" : "finish libre"}
          </span>
          <SaveIndicator status={status} />
        </div>

        <ul className="space-y-2">
          {config.players.map((name, i) => {
            const active = !finished && i === current;
            const place = state.ranking.indexOf(i);
            return (
              <li
                key={i}
                className={`flex items-center justify-between gap-3 rounded-md border px-4 py-3 transition ${
                  active ? "border-accent bg-accent-soft" : "border-line bg-surface-raised"
                } ${place >= 0 && !active ? "opacity-80" : ""}`}
              >
                <p className="min-w-0 truncate font-semibold">{name}</p>
                <span className="font-display text-3xl font-semibold tabular-nums">
                  {place >= 0 ? placeLabel(place) : state.scores[i]}
                </span>
              </li>
            );
          })}
        </ul>

        {checkout && (
          <p className="bg-surface-sunken rounded-md px-4 py-3 text-sm">
            <span className="text-ink-muted">Finish possible : </span>
            <strong>{checkout.map(dartLabel).join(" · ")}</strong>
          </p>
        )}

        {lastTurn && !finished && (
          <p role="status" className="text-ink-muted text-sm">
            Dernière volée : {config.players[lastTurn.player]}{" "}
            {lastTurn.bust ? (
              <strong className="text-danger">dépassé, volée annulée</strong>
            ) : (
              <strong className="text-ink">{lastTurn.scored} pts</strong>
            )}{" "}
            ({lastTurn.darts.map(dartLabel).join(", ")})
          </p>
        )}

        <TurnHistory config={config} turns={state.turns} />
        <DeleteGame id={id} />
      </aside>
    </div>
  );
}

/**
 * Enregistre les fléchettes en base après chaque modification.
 * Une seule requête à la fois : si on tape pendant un enregistrement,
 * la dernière version est envoyée dès que le précédent est fini.
 */
function useAutoSave(id: string, darts: Dart[]): SaveStatus {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const latest = useRef(darts);
  const saved = useRef(darts);
  const running = useRef(false);

  useEffect(() => {
    latest.current = darts;
    if (running.current || saved.current === darts) return;

    const flush = async () => {
      running.current = true;
      setStatus("saving");
      try {
        while (saved.current !== latest.current) {
          const sending = latest.current;
          const res = await saveDarts(id, sending);
          if (res.error) throw new Error(res.error);
          saved.current = sending;
        }
        setStatus("saved");
      } catch {
        setStatus("error");
      } finally {
        running.current = false;
      }
    };
    void flush();
  }, [id, darts]);

  // Prévient avant de quitter la page si tout n'est pas enregistré.
  useEffect(() => {
    if (status === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  return status;
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === "saving") return <span className="text-ink-muted">Enregistrement…</span>;
  if (status === "error")
    return <span className="text-danger">Non enregistré (réessaie en lançant)</span>;
  return <span className="text-ink-muted">Enregistré ✓</span>;
}

/** 🥇 🥈 🥉 puis « 4e », « 5e »… */
function placeLabel(place: number) {
  return ["🥇", "🥈", "🥉"][place] ?? `${place + 1}e`;
}

function ResultCard({
  config,
  ranking,
  over,
  onContinue,
}: {
  config: GameConfig;
  ranking: number[];
  over: boolean;
  onContinue: () => void;
}) {
  const [pending, start] = useTransition();
  const last = ranking.at(-1)!;
  const nextPlace = ranking.length + 1;

  return (
    <Card className="border-accent text-center">
      {ranking.length === 1 || over ? (
        <>
          <p className="text-4xl">🏆</p>
          <h2 className="mt-2 text-3xl font-semibold">{config.players[ranking[0]]} a gagné !</h2>
        </>
      ) : (
        <h2 className="text-3xl font-semibold">
          {placeLabel(ranking.length - 1)} {config.players[last]} termine {ranking.length}
          <sup>e</sup>
        </h2>
      )}

      {ranking.length > 1 && (
        <ol className="mx-auto mt-4 max-w-xs space-y-1 text-left">
          {ranking.map((p, place) => (
            <li key={p} className="flex justify-between gap-3">
              <span className="truncate">{config.players[p]}</span>
              <span>{placeLabel(place)}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {!over && (
          <Button onClick={onContinue}>
            Continuer pour la {nextPlace}
            <sup>e</sup>&nbsp;place
          </Button>
        )}
        <Button
          variant={over ? "primary" : "secondary"}
          loading={pending}
          onClick={() =>
            start(async () => {
              await createGame(config);
            })
          }
        >
          {pending ? "Création…" : "Rejouer avec les mêmes joueurs"}
        </Button>
        <Link
          href="/flechettes"
          className="border-line bg-surface-raised hover:bg-surface-sunken inline-flex h-11 items-center rounded-md border px-5 text-sm font-semibold"
        >
          Nouvelle partie
        </Link>
      </div>
      <p className="text-ink-muted mt-4 text-xs">
        Une erreur de saisie ? « Annuler » retire la dernière fléchette.
      </p>
    </Card>
  );
}

function TurnHistory({
  config,
  turns,
}: {
  config: GameConfig;
  turns: ReturnType<typeof play>["turns"];
}) {
  if (turns.length === 0) return null;
  return (
    <details className="border-line bg-surface-raised rounded-md border">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
        Toutes les volées ({turns.length})
      </summary>
      <ol className="divide-line max-h-80 divide-y overflow-y-auto border-t border-inherit text-sm">
        {[...turns].reverse().map((t, i) => (
          <li key={turns.length - i} className="flex justify-between gap-3 px-4 py-2">
            <span className="truncate">
              <span className="text-ink-muted tabular-nums">{turns.length - i}. </span>
              {config.players[t.player]}
              <span className="text-ink-muted"> · {t.darts.map(dartLabel).join(", ")}</span>
            </span>
            <span className={`shrink-0 font-semibold tabular-nums ${t.bust ? "text-danger" : ""}`}>
              {t.bust ? "dépassé" : t.scored}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}

function DeleteGame({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="danger"
      className="border-line bg-surface-raised h-12 w-full border text-base"
      loading={pending}
      onClick={() => {
        if (confirm("Supprimer cette partie de l’historique ?"))
          start(async () => {
            await deleteGame(id);
          });
      }}
    >
      {pending ? "Suppression…" : "🗑 Supprimer la partie"}
    </Button>
  );
}
