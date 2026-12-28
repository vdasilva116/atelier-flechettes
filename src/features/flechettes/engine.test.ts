import { describe, expect, it } from "vitest";
import { BOARD_ORDER, type Dart, MISS, dartValue, play, suggestCheckout } from "./engine";

const s = (segment: number): Dart => ({ segment, multiplier: 1 });
const d = (segment: number): Dart => ({ segment, multiplier: 2 });
const t = (segment: number): Dart => ({ segment, multiplier: 3 });

const duo = { players: ["Alice", "Bob"], startScore: 301, doubleOut: true };

describe("BOARD_ORDER", () => {
  it("suit l'ordre d'une vraie cible et contient chaque secteur une fois", () => {
    // Haut, droite, bas, gauche : 20, 6, 3, 11
    expect([0, 5, 10, 15].map((i) => BOARD_ORDER[i])).toEqual([20, 6, 3, 11]);
    expect(BOARD_ORDER.at(-1)).toBe(5); // le 5 est à gauche du 20
    expect([...BOARD_ORDER].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1),
    );
  });
});

describe("play", () => {
  it("retire les points et passe au joueur suivant après 3 fléchettes", () => {
    const state = play(duo, [t(20), t(20), s(20)]);
    expect(state.scores).toEqual([161, 301]);
    expect(state.currentPlayer).toBe(1);
    expect(state.turns[0].scored).toBe(140);
    expect(state.currentTurn).toBeNull();
  });

  it("garde la volée en cours tant qu'elle n'est pas finie", () => {
    const state = play(duo, [t(20), s(5)]);
    expect(state.currentPlayer).toBe(0);
    expect(state.currentTurn?.darts).toHaveLength(2);
    expect(state.scores[0]).toBe(236);
  });

  it("annule la volée si on dépasse (bust) et passe la main", () => {
    // Alice descend à 121, Bob joue, puis Alice fait T20 (61) puis T20 (-> 1, dépasse)
    const state = play(duo, [t(20), t(20), t(20), t(19), MISS, MISS, t(20), t(20)]);
    expect(state.scores[0]).toBe(121); // la volée est annulée
    expect(state.turns.at(-1)?.bust).toBe(true);
    expect(state.turns.at(-1)?.darts).toHaveLength(2);
    expect(state.currentPlayer).toBe(1);
  });

  it("exige un double pour finir en double-out", () => {
    const game = { players: ["Solo"], startScore: 40, doubleOut: true };
    expect(play(game, [s(20), s(20)]).winner).toBeNull();
    expect(play(game, [s(20), s(20)]).scores[0]).toBe(40);
    expect(play(game, [d(20)]).winner).toBe(0);
  });

  it("refuse de laisser 1 point en double-out", () => {
    const game = { players: ["Solo"], startScore: 41, doubleOut: true };
    const state = play(game, [s(20), s(20)]);
    expect(state.turns[0].bust).toBe(true);
    expect(state.scores[0]).toBe(41);
  });

  it("accepte le bull (50) comme double", () => {
    const game = { players: ["Solo"], startScore: 50, doubleOut: true };
    expect(play(game, [d(25)]).winner).toBe(0);
  });

  it("finit sur n'importe quelle fléchette sans double-out", () => {
    const game = { players: ["Solo"], startScore: 21, doubleOut: false };
    expect(play(game, [s(20), s(1)]).winner).toBe(0);
    expect(play(game, [s(20), MISS]).scores[0]).toBe(1);
  });

  it("à 2 joueurs, la partie s'arrête au premier gagnant", () => {
    const game = { players: ["A", "B"], startScore: 40, doubleOut: true };
    const state = play(game, [d(20), t(20)]);
    expect(state.winner).toBe(0);
    expect(state.ranking).toEqual([0, 1]);
    expect(state.over).toBe(true);
    expect(state.scores).toEqual([0, 40]); // la fléchette en trop est ignorée
  });

  it("à 3 joueurs, on continue pour la 2e place sans le gagnant", () => {
    const game = { players: ["A", "B", "C"], startScore: 40, doubleOut: true };
    // A gagne tout de suite, B rate sa volée, C rate sa volée…
    let state = play(game, [d(20), MISS, MISS, MISS, MISS, MISS, MISS]);
    expect(state.winner).toBe(0);
    expect(state.over).toBe(false);
    expect(state.turns.at(0)?.checkout).toBe(true);
    // … et c'est de nouveau à B (A est sauté)
    expect(state.currentPlayer).toBe(1);
    // B finit : 2e. C est 3e d'office, la partie est terminée.
    state = play(game, [d(20), MISS, MISS, MISS, MISS, MISS, MISS, d(20)]);
    expect(state.ranking).toEqual([0, 1, 2]);
    expect(state.over).toBe(true);
  });

  it("une partie solo se termine quand le joueur arrive à 0", () => {
    const state = play({ players: ["Solo"], startScore: 40, doubleOut: true }, [d(20)]);
    expect(state.ranking).toEqual([0]);
    expect(state.over).toBe(true);
  });
});

describe("suggestCheckout", () => {
  it("propose un double direct quand c'est possible", () => {
    expect(suggestCheckout(40, 3, true)).toEqual([d(20)]);
  });

  it("finit 170 avec T20 T20 Bull", () => {
    expect(suggestCheckout(170, 3, true)).toEqual([t(20), t(20), d(25)]);
  });

  it("renvoie null quand ce n'est pas faisable", () => {
    expect(suggestCheckout(169, 3, true)).toBeNull();
    expect(suggestCheckout(100, 1, true)).toBeNull();
  });

  it("chaque suggestion tombe juste et finit sur un double", () => {
    for (let score = 2; score <= 170; score++) {
      const route = suggestCheckout(score, 3, true);
      if (!route) continue;
      expect(route.reduce((n, x) => n + dartValue(x), 0)).toBe(score);
      expect(route.at(-1)?.multiplier).toBe(2);
    }
  });
});
