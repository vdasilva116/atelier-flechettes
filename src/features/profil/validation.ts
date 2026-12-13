import { z } from "zod";

/** Champ texte facultatif : espaces retirés, chaîne vide → null. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} caractères maximum`)
    .transform((v) => v || null);

/** Règles de validation, partagées entre le serveur et les tests. */
export const profileInput = z.object({
  name: z.string().trim().min(1, "Le nom est obligatoire").max(80, "80 caractères maximum"),
  bio: optionalText(500),
  city: optionalText(80),
  phone: optionalText(30).refine(
    (v) => v === null || /^[+\d][\d\s.-]{5,}$/.test(v),
    "Numéro de téléphone invalide",
  ),
  website: optionalText(200).refine(
    (v) => v === null || z.url({ protocol: /^https?$/ }).safeParse(v).success,
    "Adresse invalide (ex. https://exemple.fr)",
  ),
});

export type ProfileInput = z.infer<typeof profileInput>;
