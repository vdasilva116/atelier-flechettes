import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { site, siteTitle } from "@/config/site";

export default function Home() {
  return (
    <section className="mx-auto max-w-2xl py-16 text-center">
      <LogoMark className="mx-auto size-16" />
      <h1 className="mt-6 text-5xl font-semibold sm:text-6xl">{siteTitle}</h1>
      <p className="text-ink-muted mt-4 text-lg">{site.description}</p>
      <div className="mt-10 flex justify-center gap-3">
        <Link
          href="/inscription"
          className="bg-accent text-accent-ink rounded-md px-6 py-3 text-sm font-semibold hover:brightness-110"
        >
          Commencer
        </Link>
        <Link
          href="/connexion"
          className="border-line bg-surface-raised hover:bg-surface-sunken rounded-md border px-6 py-3 text-sm font-semibold"
        >
          J’ai déjà un compte
        </Link>
      </div>
    </section>
  );
}
