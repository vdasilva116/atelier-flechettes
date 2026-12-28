import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** Pages publiques proposées aux moteurs de recherche. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/connexion`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/inscription`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
