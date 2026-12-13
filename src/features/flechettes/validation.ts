import { z } from "zod";
import { isValidDart } from "./engine";

export const START_SCORES = [301, 401, 501, 701] as const;
export const MAX_PLAYERS = 8;

/** Création d'une partie : joueurs, score de départ, finir sur un double ou non. */
export const newGameInput = z.object({
  players: z
    .array(
      z.string().trim().min(1, "Chaque joueur doit avoir un nom").max(30, "30 caractères maximum"),
    )
    .min(1, "Il faut au moins un joueur")
    .max(MAX_PLAYERS, `${MAX_PLAYERS} joueurs maximum`),
  startScore: z.coerce
    .number()
    .int()
    .min(21, "Score de départ trop petit")
    .max(1001, "1001 maximum"),
  doubleOut: z.boolean(),
});

export type NewGameInput = z.infer<typeof newGameInput>;

export const dartsInput = z
  .array(
    z
      .object({
        segment: z.number().int(),
        multiplier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      })
      .refine(isValidDart, "Fléchette invalide"),
  )
  .max(3000);
