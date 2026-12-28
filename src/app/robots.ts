import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/**
 * Consignes pour les moteurs de recherche : tout est indexable
 * sauf l'API et les routes privées (celles du matcher de src/proxy.ts).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/tableau-de-bord", "/flechettes"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
