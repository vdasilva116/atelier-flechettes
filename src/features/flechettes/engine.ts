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
  /** Le joueur a fini (arrivé pile à 0) pendant cette volée. */
  checkout: boolean;
  /** Reste du joueur avant la volée. */
  before: number;
};

export type GameState = {
  scores: number[];
  turns: Turn[];
  currentPlayer: number;
  /** Fléchettes déjà lancées dans la volée en cours (0 à 2). */
  currentTurn: Turn | null;
  /** Joueurs dans l'ordre d'arrivée : ranking[0] = 1er, ranking[1] = 2e… */
  ranking: number[];
  /** Premier joueur arrivé à 0, ou null. */
  winner: number | null;
  /** Tout le classement est connu : plus personne ne joue. */
  over: boolean;
};

/** Ordre officiel des secteurs, dans le sens des aiguilles d'une montre en partant du haut. */
export const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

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

/**
 * Rejoue toutes les fléchettes et renvoie l'état de la partie.
 * Quand un joueur arrive à 0, il prend la place suivante du classement
 * et les autres continuent. Le dernier joueur restant prend la dernière place.
 */
export function play(config: GameConfig, darts: Dart[]): GameState {
  const count = config.players.length;
  const scores = config.players.map(() => config.startScore);
  const turns: Turn[] = [];
  const ranking: number[] = [];
  let current: Turn | null = null;
  let player = 0;

  const isOver = () => ranking.length >= Math.max(1, count - 1);
  const nextPlayer = () => {
    if (isOver()) return;
    do player = (player + 1) % count;
    while (ranking.includes(player));
  };
  const endTurn = (t: Turn) => {
    turns.push(t);
    current = null;
    nextPlayer();
  };

  for (const dart of darts) {
    if (isOver()) break; // fléchettes après la fin : ignorées
    current ??= {
      player,
      darts: [],
      scored: 0,
      bust: false,
      checkout: false,
      before: scores[player],
    };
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
      turn.checkout = true;
      ranking.push(player);
      endTurn(turn);
    } else {
      scores[player] = remaining;
      turn.scored = turn.before - remaining;
      if (turn.darts.length === 3) endTurn(turn);
    }
  }

  const over = isOver();
  if (over && count > 1) {
    // Le dernier joueur encore en jeu prend la dernière place.
    ranking.push(config.players.findIndex((_, i) => !ranking.includes(i)));
  }

  return {
    scores,
    turns,
    currentPlayer: player,
    currentTurn: current,
    ranking,
    winner: ranking[0] ?? null,
    over,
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
