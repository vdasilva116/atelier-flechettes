/**
 * Ce que tu changes en premier quand tu démarres un nouveau projet.
 * La marque reste « atelier vds » partout, seul `product` change :
 * "fléchettes", "repas", "maison"… (laisser vide pour le logo seul).
 */
export const site = {
  brand: "atelier vds",
  product: "",
  description: "Des petits outils faits maison, pour la maison.",
};

export const siteTitle = site.product ? `${site.brand} ${site.product}` : site.brand;
