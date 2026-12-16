import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/page-hero";

export const metadata: Metadata = {
  title: "O nama",
  description:
    "YU-GOD je stolarsko preduzeće porodice Paunović iz Zemuna. Upoznajte tim koji projektuje, izrađuje i montira enterijere po meri.",
  alternates: { canonical: "/o-nama" },
};

const team = [
  { name: "Aki", file: "aki.jpg" },
  { name: "Dule", file: "dule.jpg" },
  { name: "Dragan", file: "dragan.jpg" },
  { name: "Neša", file: "nesa.jpg" },
  { name: "Neša Radović", file: "nesar.jpg" },
  { name: "Vlada", file: "vlada.jpg" },
  { name: "Željadin", file: "zeljadin.jpg" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="O nama"
        title="Ljudi iza svakog projekta"
        lead="YU-GOD je stolarsko preduzeće porodice Paunović iz Zemuna. Od prve skice do montaže poslednjeg elementa, projekat vode ljudi koji ga i izrađuju."
      />

      <section aria-labelledby="prica-naslov" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <h2 id="prica-naslov" className="text-4xl sm:text-5xl">
            Naša priča
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-stone">
            <p>
              Radimo enterijere za stanove, poslovne prostore i restorane. Nameštaj
              i stolarske elemente izrađujemo u sopstvenoj radionici, što nam
              omogućava da kontrolišemo kvalitet materijala i svaki detalj obrade.
            </p>
            <p>
              Naš pristup je jednostavan: radimo ono što smo obećali, u dogovorenom
              roku, i odgovaramo za svoj rad i nakon montaže.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="tim-naslov" className="bg-paper py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Tim</p>
          <h2 id="tim-naslov" className="mt-3 text-4xl sm:text-5xl">
            Ko radi na vašem projektu
          </h2>
          <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {team.map((member) => (
              <li key={member.file} className="text-center">
                <figure>
                  <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-full ring-4 ring-gold-soft">
                    <Image
                      src={`/people/${member.file}`}
                      alt={`Fotografija člana tima: ${member.name}`}
                      fill
                      sizes="(min-width: 1024px) 220px, (min-width: 768px) 33vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-4 font-display text-2xl text-forest">
                    {member.name}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
