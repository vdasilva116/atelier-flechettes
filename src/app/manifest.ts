import type { MetadataRoute } from "next";
import { site, siteTitle } from "@/config/site";

/** Manifeste web : rend l'app installable (écran d'accueil, plein écran). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteTitle,
    short_name: site.product || site.brand,
    description: site.description,
    start_url: "/tableau-de-bord",
    display: "standalone",
    background_color: "#fbf7f0",
    theme_color: "#fbf7f0",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
