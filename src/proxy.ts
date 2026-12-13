import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Redirections rapides selon la présence du cookie de session :
 * - connecté sur l’accueil « / » → fléchettes ;
 * - non connecté sur une route privée → /connexion.
 * ⚠️ Ce n'est qu'une vérification optimiste : chaque page et action
 * revérifie la session avec requireUser().
 */
export function proxy(request: NextRequest) {
  const hasSession = Boolean(getSessionCookie(request));
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return hasSession
      ? NextResponse.redirect(new URL("/flechettes", request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    const url = new URL("/connexion", request.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

// Ajoute ici les routes privées de tes futures fonctionnalités.
export const config = {
  matcher: ["/", "/tableau-de-bord/:path*", "/flechettes/:path*"],
};
