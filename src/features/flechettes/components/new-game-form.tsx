"use client";

import { useState, useTransition } from "react";
import { Button, Input } from "@/components/ui";
import { createGame } from "../actions";
import { MAX_PLAYERS, START_SCORES } from "../validation";

const defaultName = (i: number) => `Joueur ${i + 1}`;

export function NewGameForm({ lastPlayers }: { lastPlayers: string[] | null }) {
  const [players, setPlayers] = useState<string[]>(lastPlayers ?? ["Joueur 1", "Joueur 2"]);
  const [startScore, setStartScore] = useState(301);
  const [custom, setCustom] = useState(false);
  const [doubleOut, setDoubleOut] = useState(true);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const setCount = (n: number) =>
    setPlayers((prev) =>
      n > prev.length
        ? [
            ...prev,
            ...Array.from({ length: n - prev.length }, (_, i) => defaultName(prev.length + i)),
          ]
        : prev.slice(0, n),
    );

  const rename = (i: number, name: string) =>
    setPlayers((prev) => prev.map((p, j) => (j === i ? name : p)));

  const shuffle = () => setPlayers((prev) => [...prev].sort(() => Math.random() - 0.5));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    start(async () => {
      const res = await createGame({ players, startScore, doubleOut });
      if (res?.error) setError(res.error);
    });
  };

  const chip = (active: boolean) =>
    `h-11 min-w-16 rounded-md border px-4 text-sm font-semibold transition ${
      active
        ? "border-accent bg-accent text-accent-ink"
        : "border-line bg-surface-raised hover:bg-surface-sunken"
    }`;

  return (
    <form onSubmit={submit} className="space-y-7">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-semibold">Nombre de joueurs</legend>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            className="size-11 px-0 text-lg"
            aria-label="Retirer un joueur"
            disabled={players.length <= 1}
            onClick={() => setCount(players.length - 1)}
          >
            −
          </Button>
          <span className="font-display w-8 text-center text-3xl font-semibold tabular-nums">
            {players.length}
          </span>
          <Button
            type="button"
            variant="secondary"
            className="size-11 px-0 text-lg"
            aria-label="Ajouter un joueur"
            disabled={players.length >= MAX_PLAYERS}
            onClick={() => setCount(players.length + 1)}
          >
            +
          </Button>
          {players.length > 1 && (
            <Button type="button" variant="ghost" className="ml-auto" onClick={shuffle}>
              🔀 Ordre au hasard
            </Button>
          )}
        </div>
        <ol className="grid gap-2 sm:grid-cols-2">
          {players.map((name, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="text-ink-muted w-5 text-right text-sm tabular-nums">{i + 1}.</span>
              <Input
                value={name}
                onChange={(e) => rename(i, e.target.value)}
                onFocus={(e) => name === defaultName(i) && e.target.select()}
                maxLength={30}
                required
                aria-label={`Nom du joueur ${i + 1}`}
              />
            </li>
          ))}
        </ol>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Mode de jeu</legend>
        <div className="flex flex-wrap gap-2">
          {START_SCORES.map((s) => (
            <button
              key={s}
              type="button"
              className={chip(!custom && startScore === s)}
              onClick={() => {
                setCustom(false);
                setStartScore(s);
              }}
            >
              {s}
            </button>
          ))}
          <button type="button" className={chip(custom)} onClick={() => setCustom(true)}>
            Autre
          </button>
          {custom && (
            <Input
              type="number"
              inputMode="numeric"
              min={21}
              max={1001}
              value={startScore}
              onChange={(e) => setStartScore(Number(e.target.value))}
              className="w-28"
              aria-label="Score de départ"
              autoFocus
            />
          )}
        </div>
      </fieldset>

      <label className="border-line bg-surface-raised flex cursor-pointer items-center justify-between gap-4 rounded-md border px-4 py-3">
        <span>
          <span className="block text-sm font-semibold">Finir sur un double</span>
          <span className="text-ink-muted block text-xs">
            La dernière fléchette doit tomber sur un double (ou le bull) pour arriver pile à 0.
          </span>
        </span>
        <input
          type="checkbox"
          checked={doubleOut}
          onChange={(e) => setDoubleOut(e.target.checked)}
          className="accent-accent size-5 shrink-0"
        />
      </label>

      <div className="flex items-center gap-4">
        <Button type="submit" loading={pending} className="h-12 px-8 text-base">
          {pending ? "Création de la partie…" : "Lancer la partie"}
        </Button>
        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
