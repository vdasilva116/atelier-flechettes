import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { UserMenu } from "@/components/user-menu";
import { site, siteTitle } from "@/config/site";
import "./globals.css";

// Polices servies depuis le projet (aucun appel à Google au build).
const fraunces = localFont({
  src: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});

const figtree = localFont({
  src: "../../node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2",
  variable: "--font-figtree",
  weight: "300 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: siteTitle, template: `%s · ${siteTitle}` },
  description: site.description,
  // Ajout à l'écran d'accueil de l'iPhone : s'ouvre en plein écran, comme une app.
  appleWebApp: { capable: true, title: site.product || site.brand, statusBarStyle: "default" },
};

// Couleur de la barre du navigateur, assortie au fond clair ou sombre.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1915" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${figtree.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-line border-b">
          <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
            <Link href="/" aria-label={siteTitle} className="shrink-0">
              <Logo />
            </Link>
            {/* La session est lue à la requête : on l'isole dans un Suspense
                pour que le reste de la page s'affiche instantanément. */}
            <Suspense fallback={<div className="h-8 w-24" />}>
              <UserMenu />
            </Suspense>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
