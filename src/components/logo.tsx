import { site } from "@/config/site";

/** Le symbole : une arche (la porte de l'atelier) et une braise (la forge). */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path fill="var(--accent)" d="M12 56V30a20 20 0 0 1 40 0v26q0 4-4 4H16q-4 0-4-4Z" />
      <circle fill="var(--touch)" cx="32" cy="44" r="8" />
    </svg>
  );
}

/** Logo complet : symbole + « atelier vds » + nom du produit en émeraude. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      {/* Sur téléphone, seul le nom du produit tient à côté du menu. */}
      <span
        className={`font-display text-2xl leading-none font-semibold whitespace-nowrap ${site.product ? "hidden sm:inline" : ""}`}
      >
        {site.brand}
      </span>
      {site.product && (
        <span className="text-accent text-lg leading-none font-medium whitespace-nowrap">
          {site.product}
        </span>
      )}
    </span>
  );
}
