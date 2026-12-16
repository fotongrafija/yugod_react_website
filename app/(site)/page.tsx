import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ProjectCard from "@/components/project-card";
import { getFeaturedProjects } from "@/lib/projects";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | ${SITE.slogan}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

const services = [
  {
    title: "Stanovi i kuće",
    text: "Kuhinje, garderobe, biblioteke i nameštaj po meri, usklađeni sa prostorom, navikama i vašim ukusom.",
    href: "/izvedeni-projekti?kategorija=privatni",
  },
  {
    title: "Poslovni prostori",
    text: "Restorani, lokali i javni prostori sa funkcionalnim rešenjima za goste, osoblje i brend.",
    href: "/izvedeni-projekti?kategorija=poslovni",
  },
  {
    title: "Specijalni projekti",
    text: "Police, vitrine, pulte i nestandardna rešenja koja traže preciznost i pažljivu izradu.",
    href: "/izvedeni-projekti?kategorija=specijalni",
  },
];

const steps = [
  {
    title: "Razgovor i merenje",
    text: "Slušamo šta vam treba, obilazimo prostor i merimo sve što je potrebno za precizan projekat.",
  },
  {
    title: "Projekat i predlog",
    text: "Pripremamo crteže i predlog materijala i završne obrade, a vi odobravate pre početka izrade.",
  },
  {
    title: "Izrada u radionici",
    text: "Sve faze obrade drveta odvijaju se u našoj stolarskoj radionici, uz kontrolu kvaliteta na svakom koraku.",
  },
  {
    title: "Montaža i predaja",
    text: "Montiramo nameštaj na licu mesta i predajemo prostor spreman za upotrebu, uz našu odgovornost za rezultat.",
  },
];

export default async function HomePage() {
  const featured = await getFeaturedProjects(3);

  return (
    <>
      <section
        aria-labelledby="hero-naslov"
        className="relative isolate overflow-hidden bg-forest-deep text-white"
      >
        <Image
          src="/projects/sun-moon-and-stars/cover.jpg"
          alt="Enterijer restorana Sun Moon & Stars u Nušićevoj ulici, izrađen po meri"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover opacity-60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-r from-forest-deep via-forest-deep/70 to-forest-deep/10"
        />
        <div className="mx-auto flex min-h-[72vh] max-w-7xl flex-col justify-center gap-8 px-5 py-24 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold-soft">
            Enterijeri po meri · Zemun, Beograd
          </p>
          <h1
            id="hero-naslov"
            className="max-w-4xl text-5xl leading-[1.05] text-white sm:text-6xl lg:text-7xl"
          >
            Vaš projekat je naša odgovornost
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            Projektujemo, izrađujemo i montiramo enterijere za stanove, poslovne
            prostore i restorane. Sve radimo u našoj stolarskoj radionici, pa
            znamo tačno šta predajemo.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/izvedeni-projekti"
              className="inline-flex items-center rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-gold/90"
            >
              Pogledajte izvedene projekte
            </Link>
            <Link
              href="/kontakt"
              className="inline-flex items-center rounded-full border border-white/60 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-forest"
            >
              Zakažite konsultacije
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="usluge-naslov" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Šta radimo</p>
          <h2 id="usluge-naslov" className="mt-3 text-4xl sm:text-5xl">
            Enterijer od prvog crteža do montaže
          </h2>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {services.map((service, index) => (
            <li key={service.title}>
              <Link
                href={service.href}
                className="group flex h-full flex-col gap-4 rounded-2xl border-t-4 border-gold bg-paper p-8 ring-1 ring-forest/10 transition-all hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none"
              >
                <span className="font-display text-5xl leading-none text-gold/60" aria-hidden="true">
                  0{index + 1}
                </span>
                <span className="font-display text-3xl text-forest">{service.title}</span>
                <span className="leading-relaxed text-stone">{service.text}</span>
                <span className="mt-auto pt-4 text-sm font-semibold text-forest underline-offset-4 group-hover:underline">
                  Pogledajte primere
                  <span aria-hidden="true"> →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="izdvojeni-naslov" className="bg-paper py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Reference</p>
              <h2 id="izdvojeni-naslov" className="mt-3 text-4xl sm:text-5xl">
                Izdvojeni projekti
              </h2>
            </div>
            <Link
              href="/izvedeni-projekti"
              className="text-sm font-semibold text-forest underline-offset-4 hover:underline"
            >
              Svi izvedeni projekti <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="proces-naslov" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Kako radimo</p>
            <h2 id="proces-naslov" className="mt-3 text-4xl sm:text-5xl">
              Jasan proces, bez iznenađenja
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-stone">
              Svaki projekat ima jasne korake, dogovorene rokove i jednog
              odgovornog čoveka sa kojim razgovarate od prvog do poslednjeg dana.
            </p>
          </div>
          <ol className="grid gap-8 sm:grid-cols-2">
            {steps.map((step, index) => (
              <li key={step.title} className="border-l-2 border-gold pl-6">
                <span className="font-display text-4xl text-gold" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3 className="mt-2 text-2xl">
                  <span className="sr-only">Korak {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-3 leading-relaxed text-stone">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="radionica-naslov" className="bg-forest text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
            <Image
              src="/images/wood-detail.jpg"
              alt="Detalj obrade drveta: strugotina i drvena daska u radionici YU-GOD"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-soft">Naša radionica</p>
            <h2 id="radionica-naslov" className="text-4xl text-white sm:text-5xl">
              Porodična stolarija sa poverenjem u svakom detalju
            </h2>
            <p className="leading-relaxed text-white/80">
              YU-GOD je stolarsko preduzeće porodice Paunović. Radimo u
              sopstvenom proizvodnom pogonu, pa kontrolišemo materijal, obradu i
              završnu montažu.
            </p>
            <Link
              href="/proizvodni-pogon"
              className="inline-flex items-center rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-forest"
            >
              Obiđite proizvodni pogon
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-naslov" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-gold-soft/60 p-10 md:flex-row md:items-center lg:p-14">
          <div className="max-w-xl">
            <h2 id="cta-naslov" className="text-4xl sm:text-5xl">
              Imate prostor i ideju?
            </h2>
            <p className="mt-4 leading-relaxed text-stone">
              Javite nam se telefonom ili porukom. Dogovorićemo razgovor i
              merenje prostora.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href={`tel:${SITE.phoneHref}`}
              className="inline-flex items-center rounded-full bg-forest px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-forest-deep"
            >
              Pozovite {SITE.phone}
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex items-center rounded-full border border-forest/30 px-7 py-3.5 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
            >
              Pišite na {SITE.email}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
