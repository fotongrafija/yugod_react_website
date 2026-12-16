import Image from "next/image";
import Link from "next/link";
import { DOCUMENTS, NAV_ITEMS, SITE } from "@/lib/site";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-forest text-white/90">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-3 lg:px-8">
        <div className="space-y-5">
          <div className="inline-block rounded-xl bg-cream px-4 py-3">
            <Image
              src="/brand/logo.png"
              alt="YU-GOD d.o.o. logo"
              width={700}
              height={100}
              className="h-10 w-auto"
            />
          </div>
          <p className="font-display text-2xl italic text-gold-soft">
            {SITE.slogan}
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">
            {SITE.description}
          </p>
        </div>

        <nav aria-labelledby="footer-nav-title">
          <h2 id="footer-nav-title" className="mb-4 font-sans text-sm font-semibold uppercase tracking-widest text-gold-soft">
            Sajt
          </h2>
          <ul className="grid gap-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="rounded underline-offset-4 hover:text-white hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 font-sans text-sm font-semibold uppercase tracking-widest text-gold-soft">
            Kontakt
          </h2>
          <address className="space-y-2 text-sm not-italic leading-relaxed">
            <p>{SITE.name}</p>
            <p>
              {SITE.address.street}, {SITE.address.postalCode} {SITE.address.city}
            </p>
            <p>
              Telefon:{" "}
              <a href={`tel:${SITE.phoneHref}`} className="underline-offset-4 hover:underline">
                {SITE.phone}
              </a>
            </p>
            <p>
              E-pošta:{" "}
              <a href={`mailto:${SITE.email}`} className="underline-offset-4 hover:underline">
                {SITE.email}
              </a>
            </p>
          </address>
          <h3 className="mb-2 mt-6 text-sm font-semibold text-gold-soft">Pravna dokumenta</h3>
          <ul className="grid gap-1 text-sm">
            {DOCUMENTS.map((doc) => (
              <li key={doc.href}>
                <a
                  href={doc.href}
                  className="underline-offset-4 hover:underline"
                  aria-label={`${doc.label} (PDF, otvara se u novom tabu)`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {doc.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-center text-xs text-white/60 lg:px-8">
          © {year} {SITE.name}, {SITE.address.street}, {SITE.address.city}. Sva prava zadržana.
        </p>
      </div>
    </footer>
  );
}
