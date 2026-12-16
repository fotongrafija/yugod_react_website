import type { Metadata } from "next";
import PageHero from "@/components/page-hero";
import { PARTNERS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Saradnici",
  description:
    "Firme sa kojima YU-GOD sarađuje na projektima enterijera i nameštaja po meri.",
  alternates: { canonical: "/saradnici" },
};

export default function PartnersPage() {
  return (
    <>
      <PageHero
        eyebrow="Saradnici"
        title="Firme sa kojima radimo"
        lead="Na projektima sarađujemo sa pouzdanim partnerima. Njihove sajtove možete posetiti direktno."
      />

      <section aria-labelledby="partneri-naslov" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <h2 id="partneri-naslov" className="sr-only">
          Spisak saradnika
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {PARTNERS.map((partner) => (
            <li key={partner.name}>
              <article className="flex h-full flex-col gap-4 rounded-2xl bg-paper p-8 ring-1 ring-forest/10">
                <h3 className="font-display text-3xl text-forest">{partner.name}</h3>
                <p className="leading-relaxed text-stone">{partner.address}</p>
                <a
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Poseti sajt firme ${partner.name} (otvara se u novom tabu)`}
                  className="mt-auto inline-flex w-fit items-center rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
                >
                  {partner.host}
                  <span aria-hidden="true" className="ml-2">↗</span>
                </a>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
