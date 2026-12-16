import type { Metadata } from "next";
import PageHero from "@/components/page-hero";
import { DOCUMENTS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontakt",
  description: `Kontaktirajte YU-GOD: ${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}, telefon ${SITE.phone}, e-pošta ${SITE.email}.`,
  alternates: { canonical: "/kontakt" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Kontakt"
        title="Javite nam se"
        lead="Pišite nam, pozovite nas ili nas posetite u radnom vremenu. Razgovor i merenje prostora dogovaramo bez obaveza."
      />

      <section aria-labelledby="kontakt-podaci" className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-2 lg:px-8">
        <h2 id="kontakt-podaci" className="sr-only">
          Kontakt podaci
        </h2>

        <address className="grid gap-8 rounded-3xl bg-paper p-8 not-italic ring-1 ring-forest/10 sm:grid-cols-2 lg:p-10">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gold">Adresa</h3>
            <p className="mt-2 text-lg leading-relaxed text-ink">
              {SITE.name}
              <br />
              {SITE.address.street}
              <br />
              {SITE.address.postalCode} {SITE.address.city}, Srbija
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gold">Radno vreme</h3>
            <p className="mt-2 text-lg leading-relaxed text-ink">{SITE.hours}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gold">Telefon</h3>
            <p className="mt-2 text-lg text-ink">
              <a href={`tel:${SITE.phoneHref}`} className="underline-offset-4 hover:underline">
                {SITE.phone}
              </a>
            </p>
            <p className="mt-1 text-stone">
              Faks: <span className="text-ink">{SITE.fax}</span>
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gold">E-pošta</h3>
            <p className="mt-2 text-lg text-ink">
              <a href={`mailto:${SITE.email}`} className="break-all underline-offset-4 hover:underline">
                {SITE.email}
              </a>
            </p>
          </div>
          <div className="sm:col-span-2">
            <a
              href={SITE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Otvori lokaciju ${SITE.address.street}, ${SITE.address.city} u Google Mapama (otvara se u novom tabu)`}
              className="inline-flex rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              Otvorite lokaciju u mapi
            </a>
          </div>
        </address>

        <div className="rounded-3xl bg-gold-soft/50 p-8 lg:p-10">
          <h2 className="text-3xl sm:text-4xl">Pravna dokumenta</h2>
          <p className="mt-4 leading-relaxed text-stone">
            Dokumenta o registraciji preduzeća možete preuzeti u PDF formatu.
          </p>
          <ul className="mt-8 grid gap-4">
            {DOCUMENTS.map((doc) => (
              <li key={doc.href}>
                <a
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${doc.label} (PDF, otvara se u novom tabu)`}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-paper px-6 py-4 font-medium text-forest ring-1 ring-forest/10 hover:bg-white"
                >
                  <span>{doc.label}</span>
                  <span aria-hidden="true" className="rounded-full bg-forest/10 px-3 py-1 text-xs font-semibold uppercase">
                    PDF
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
