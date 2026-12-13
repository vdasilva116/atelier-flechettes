/**
 * Ce que tu changes en premier quand tu démarres un nouveau projet.
 * La marque reste « atelier vds » partout, seul `product` change :
 * "fléchettes", "repas", "maison"… (laisser vide pour le logo seul).
 */
export const site = {
  brand: "atelier vds",
  product: "fléchettes",
  description:
    "Le compteur de points pour la cible en liège : 301, 501, finish sur un double et historique des parties.",
};

export const siteTitle = site.product ? `${site.brand} ${site.product}` : site.brand;
