import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Stranica nije pronađena",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center gap-6 px-5 py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Greška 404</p>
      <h1 className="text-5xl">Ova stranica nije pronađena</h1>
      <p className="text-lg leading-relaxed text-stone">
        Možda je adresa promenjena ili stranica više ne postoji. Vratite se na početnu ili pogledajte naše projekte.
      </p>
      <div className="flex flex-wrap gap-4">
        <Link href="/" className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-deep">
          Početna strana
        </Link>
        <Link href="/izvedeni-projekti" className="rounded-full border border-forest/30 px-6 py-3 text-sm font-semibold text-forest hover:bg-forest/10">
          Izvedeni projekti
        </Link>
      </div>
    </section>
  );
}
