/**
 * Liste des fonctionnalités affichées sur le tableau de bord.
 * Quand tu crées une nouvelle fonctionnalité, ajoute-la ici.
 */
export type Feature = {
  title: string;
  description: string;
  href: string;
};

export const features: Feature[] = [
  { title: "Fléchettes", description: "Nouvelle partie et historique", href: "/flechettes" },
  // { title: "Repas", description: "Planning et liste de courses", href: "/repas" },
];
