/**
 * Ce que tu changes en premier quand tu démarres un nouveau projet.
 * La marque reste « atelier vds » partout, seul `product` change :
 * "fléchettes", "repas", "maison"… (laisser vide pour le logo seul).
 */
export const site = {
  brand: "atelier vds",
  product: "fléchettes",
  description:
    "Compte les points de tes parties de fléchettes à la maison : 301, 501, finish sur un double et classement entre amis.",
  /** Adresse publique du site, sans slash final (SEO, manifeste, sitemap). */
  url: "https://flechettes.ateliervds.fr",
};

export const siteTitle = site.product ? `${site.brand} ${site.product}` : site.brand;
