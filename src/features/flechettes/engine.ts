/**
 * Moteur de jeu « x01 » (301, 401, 501…), sans dépendance : utilisable
 * côté navigateur comme côté serveur, et testé dans engine.test.ts.
 *
 * Principe : on ne stocke que la liste des fléchettes lancées, dans l'ordre.
 * Tout le reste (scores, joueur courant, volées, gagnant) est recalculé en
 * rejouant cette liste. Annuler = retirer la dernière fléchette.
 */

/** Une fléchette : secteur 1-20, 25 pour le bull, 0 pour une fléchette ratée. */
export type Dart = { segment: number; multiplier: 1 | 2 | 3 };

export type GameConfig = {
  players: string[];
  startScore: number;
  doubleOut: boolean;
};

export type Turn = {
  player: number;
  darts: Dart[];
  /** Points marqués pendant la volée (0 si elle a « sauté »). */
  scored: number;
  bust: boolean;
  /** Reste du joueur avant la volée. */
  before: number;
};

export type GameState = {
  scores: number[];
  turns: Turn[];
  currentPlayer: number;
  /** Fléchettes déjà lancées dans la volée en cours (0 à 2). */
  currentTurn: Turn | null;
  winner: number | null;
};

export const MISS: Dart = { segment: 0, multiplier: 1 };

export function dartValue(d: Dart) {
  return d.segment * d.multiplier;
}

export function isDouble(d: Dart) {
  return d.multiplier === 2 && d.segment > 0;
}

export function dartLabel(d: Dart) {
  if (d.segment === 0) return "Raté";
  if (d.segment === 25) return d.multiplier === 2 ? "Bull" : "25";
  return `${["", "", "D", "T"][d.multiplier]}${d.segment}`;
}

export function isValidDart(d: Dart) {
  if (d.segment === 0) return d.multiplier === 1;
  if (d.segment === 25) return d.multiplier !== 3;
  return Number.isInteger(d.segment) && d.segment >= 1 && d.segment <= 20;
}

/** Rejoue toutes les fléchettes et renvoie l'état de la partie. */
export function play(config: GameConfig, darts: Dart[]): GameState {
  const scores = config.players.map(() => config.startScore);
  const turns: Turn[] = [];
  let current: Turn | null = null;
  let player = 0;
  let winner: number | null = null;

  const endTurn = (t: Turn) => {
    turns.push(t);
    current = null;
    player = (player + 1) % config.players.length;
  };

  for (const dart of darts) {
    if (winner !== null) break; // fléchettes après la victoire : ignorées
    current ??= { player, darts: [], scored: 0, bust: false, before: scores[player] };
    const turn: Turn = current;
    turn.darts.push(dart);

    const remaining = scores[player] - dartValue(dart);
    const bust =
      remaining < 0 ||
      (config.doubleOut && remaining === 1) ||
      (config.doubleOut && remaining === 0 && !isDouble(dart));

    if (bust) {
      scores[player] = turn.before; // la volée ne compte pas
      turn.scored = 0;
      turn.bust = true;
      endTurn(turn);
    } else if (remaining === 0) {
      scores[player] = 0;
      turn.scored = turn.before;
      winner = player;
      turns.push(turn);
      current = null;
    } else {
      scores[player] = remaining;
      turn.scored = turn.before - remaining;
      if (turn.darts.length === 3) endTurn(turn);
    }
  }

  return { scores, turns, currentPlayer: player, currentTurn: current, winner };
}

export type PlayerStats = {
  darts: number;
  /** Moyenne pour 3 fléchettes. */
  average: number;
  bestTurn: number;
  busts: number;
  /** Nombre de volées à 100 points ou plus. */
  tons: number;
};

export function playerStats(state: GameState, player: number): PlayerStats {
  const turns = state.turns.filter((t) => t.player === player);
  const darts = turns.reduce((n, t) => n + t.darts.length, 0);
  const scored = turns.reduce((n, t) => n + t.scored, 0);
  return {
    darts,
    average: darts ? Math.round((scored / darts) * 3 * 10) / 10 : 0,
    bestTurn: Math.max(0, ...turns.map((t) => t.scored)),
    busts: turns.filter((t) => t.bust).length,
    tons: turns.filter((t) => t.scored >= 100).length,
  };
}

/* ------------------------------------------------------------------ */
/* Suggestions de finish                                              */
/* ------------------------------------------------------------------ */

// Ordre de préférence : les gros triples d'abord, puis les simples.
const SETUP: Dart[] = [
  ...[20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(
    (s) => ({ segment: s, multiplier: 3 }) as Dart,
  ),
  { segment: 25, multiplier: 2 },
  { segment: 25, multiplier: 1 },
  ...[20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(
    (s) => ({ segment: s, multiplier: 1 }) as Dart,
  ),
  ...[20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(
    (s) => ({ segment: s, multiplier: 2 }) as Dart,
  ),
];

// Doubles préférés pour finir (D20, D16, D8… se « replient » bien).
const FINISH_DOUBLES: Dart[] = [
  20, 16, 8, 18, 12, 10, 4, 2, 1, 19, 17, 15, 14, 13, 11, 9, 7, 6, 5, 3,
].map((s) => ({ segment: s, multiplier: 2 }) as Dart);
FINISH_DOUBLES.push({ segment: 25, multiplier: 2 });

/**
 * Propose une façon de finir avec les fléchettes restantes de la volée,
 * ou null s'il n'y en a pas. Préfère le moins de fléchettes possible.
 */
export function suggestCheckout(
  remaining: number,
  dartsLeft: number,
  doubleOut: boolean,
): Dart[] | null {
  const finals = doubleOut ? FINISH_DOUBLES : [...SETUP];
  for (let n = 1; n <= dartsLeft; n++) {
    const found = search(remaining, n, finals);
    if (found) return found;
  }
  return null;
}

function search(remaining: number, n: number, finals: Dart[]): Dart[] | null {
  if (n === 1) {
    const last = finals.find((d) => dartValue(d) === remaining);
    return last ? [last] : null;
  }
  for (const d of SETUP) {
    const rest = remaining - dartValue(d);
    if (rest < 2 && finals === FINISH_DOUBLES) continue;
    if (rest < 1) continue;
    const tail = search(rest, n - 1, finals);
    if (tail) return [d, ...tail];
  }
  return null;
}
