import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { SITE } from "@/lib/site";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: SITE.name,
    alternateName: SITE.shortName,
    url: SITE.url,
    logo: `${SITE.url}/brand/logo.png`,
    image: `${SITE.url}/projects/sun-moon-and-stars/cover.jpg`,
    description: SITE.description,
    telephone: SITE.phone,
    faxNumber: SITE.fax,
    email: SITE.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      postalCode: SITE.address.postalCode,
      addressLocality: SITE.address.city,
      addressCountry: SITE.address.country,
    },
    areaServed: ["Beograd", "Srbija"],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "17:00",
      },
    ],
    knowsAbout: ["enterijeri po meri", "stolarija", "nameštaj po meri", "restoranski enterijeri"],
  };

  return (
    <>
      <a href="#glavni-sadrzaj" className="skip-link">
        Preskoči na sadržaj
      </a>
      <SiteHeader />
      <main id="glavni-sadrzaj" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
