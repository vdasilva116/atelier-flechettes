"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Lien de l'en-tête, mis en avant quand on est sur sa page (ou une sous-page). */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={active ? "text-ink font-semibold" : "text-ink-muted hover:text-ink"}
    >
      {children}
    </Link>
  );
}
