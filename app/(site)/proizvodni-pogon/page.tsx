import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/page-hero";

export const metadata: Metadata = {
  title: "Proizvodni pogon",
  description:
    "Proizvodni pogon YU-GOD-a u Zemunu: obrada drveta, furnira i masiva, izrada nameštaja po meri i kontrola kvaliteta pre montaže.",
  alternates: { canonical: "/proizvodni-pogon" },
};

const stages = [
  "Izbor i priprema materijala: masiv, furnir i ploče proveravamo pre obrade.",
  "Ručna i mašinska obrada: rezanje, glodanje i oblikovanje prema crtežu.",
  "Sklapanje i završna obrada: lakiranje, poliranje i kontrola svakog elementa.",
  "Priprema za montažu: označavanje, pakovanje i transport do objekta.",
];

export default function FactoryPage() {
  return (
    <>
      <PageHero
        eyebrow="Proizvodni pogon"
        title="Sve faze izrade pod jednim krovom"
        lead="Nameštaj i stolarske elemente pravimo u sopstvenom proizvodnom pogonu. Zato znamo šta je unutra, kako je obrađeno i zašto će dugo trajati."
      />

      <section aria-labelledby="faze-naslov" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <h2 id="faze-naslov" className="text-4xl sm:text-5xl">
              Od sirovog drveta do gotovog elementa
            </h2>
            <ol className="mt-10 space-y-6">
              {stages.map((stage, index) => (
                <li key={stage} className="flex gap-5">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-soft font-semibold text-forest"
                  >
                    {index + 1}
                  </span>
                  <span className="pt-1.5 leading-relaxed text-stone">
                    <span className="sr-only">Korak {index + 1}: </span>
                    {stage}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-6">
            <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-forest/10">
              <Image
                src="/images/factory-1.jpg"
                alt="Ručni alati za obradu drveta na radnom stolu u radionici YU-GOD"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </figure>
            <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-forest/10">
              <Image
                src="/images/factory-2.jpg"
                alt="Majstor obrađuje drvenu dasku na stolnoj blanjalici u proizvodnom pogonu YU-GOD"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </figure>
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-pogon" className="bg-paper py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 md:flex-row md:items-center lg:px-8">
          <h2 id="cta-pogon" className="max-w-2xl text-3xl sm:text-4xl">
            Želite da vidite kako radimo?
          </h2>
          <Link
            href="/kontakt"
            className="inline-flex rounded-full bg-forest px-7 py-3.5 text-sm font-semibold text-white hover:bg-forest-deep"
          >
            Dogovorite posetu radionici
          </Link>
        </div>
      </section>
    </>
  );
}
