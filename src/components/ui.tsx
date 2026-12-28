import type { ComponentProps, ReactNode } from "react";

/**
 * Composants de base aux couleurs de « atelier vds ».
 * Arrondis généreux, ombres douces, une seule couleur d'action : l'accent.
 */

function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Petit cercle qui tourne, de la couleur du texte autour. */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cx("size-4 shrink-0 animate-spin", className)}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Écran de chargement d'une page entière (fichiers loading.tsx). */
export function PageLoading({ label = "Chargement…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="text-ink-muted flex min-h-[40vh] flex-col items-center justify-center gap-3"
    >
      <Spinner className="text-accent size-8" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** Affiche un spinner et bloque le bouton pendant une action. */
  loading?: boolean;
};

export function Button({
  variant = "primary",
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition disabled:opacity-50",
        "focus-visible:ring-accent focus-visible:ring-offset-surface outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        variant === "primary" && "bg-accent text-accent-ink hover:brightness-110",
        variant === "secondary" && "border-line bg-surface-raised hover:bg-surface-sunken border",
        variant === "ghost" && "hover:bg-surface-sunken",
        variant === "danger" && "text-danger hover:bg-surface-sunken",
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cx(
        "border-line bg-surface-raised h-11 w-full rounded-md border px-4 text-base outline-none sm:text-sm",
        "placeholder:text-ink-muted focus:border-accent focus:ring-accent-soft focus:ring-4",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cx(
        "border-line bg-surface-raised w-full rounded-md border px-4 py-3 text-base outline-none sm:text-sm",
        "placeholder:text-ink-muted focus:border-accent focus:ring-accent-soft focus:ring-4",
        className,
      )}
      {...props}
    />
  );
}

/** Champ de formulaire : libellé au-dessus, aide facultative en dessous. */
export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cx("block space-y-1.5", className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="text-ink-muted block text-xs">{hint}</span>}
    </label>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx("border-line bg-surface-raised shadow-soft rounded-lg border p-6", className)}
      {...props}
    />
  );
}
