export const SITE = {
  name: "YU-GOD d.o.o.",
  shortName: "YU-GOD",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://yugod.rs",
  slogan: "Vaš projekat je naša odgovornost",
  description:
    "Enterijeri po meri za stanove, poslovne prostore i restorane. Projektovanje, izrada i montaža u našoj stolarskoj radionici u Zemunu.",
  locale: "sr_RS",
  phone: "+381 11 307 68 57",
  phoneHref: "+381113076857",
  fax: "+381 11 307 68 34",
  email: "yugodzemun@gmail.com",
  address: {
    street: "Tošin bunar 52",
    postalCode: "11080",
    city: "Zemun",
    country: "RS",
  },
  hours: "Ponedeljak – subota, 9:00 – 17:00",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Tošin+bunar+52+Zemun",
} as const;

export const NAV_ITEMS = [
  { href: "/", label: "Početna strana" },
  { href: "/o-nama", label: "O nama" },
  { href: "/izvedeni-projekti", label: "Izvedeni projekti" },
  { href: "/saradnici", label: "Saradnici" },
  { href: "/proizvodni-pogon", label: "Proizvodni pogon" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

export const CATEGORIES = [
  {
    id: "poslovni",
    label: "Poslovni prostori",
    description: "Restorani, lokali i javni prostori",
  },
  {
    id: "privatni",
    label: "Privatni prostori",
    description: "Stanovi, kuće i nameštaj po meri",
  },
  {
    id: "specijalni",
    label: "Specijalni projekti",
    description: "Police, nameštaj i posebna rešenja",
  },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryLabel(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export const PARTNERS = [
  {
    name: "Xylon d.o.o.",
    address: "Vojvođanska 401",
    url: "http://www.xylon.rs",
    host: "www.xylon.rs",
  },
  {
    name: "Elastoflex d.o.o.",
    address: "Dimitrija Tucovića 12",
    url: "http://www.elastoflex.rs",
    host: "www.elastoflex.rs",
  },
  {
    name: "DELUX d.o.o.",
    address: "Antifašističke borbe 19, lokal 66, Novi Beograd",
    url: "http://www.delux.co.rs",
    host: "www.delux.co.rs",
  },
] as const;

export const DOCUMENTS = [
  {
    href: "/documents/IdentifikacioniList.pdf",
    label: "Identifikacioni list",
  },
  {
    href: "/documents/ResenjeAPR.pdf",
    label: "Rešenje Agencije za privredne registre",
  },
  {
    href: "/documents/PotvrdaOPDV.pdf",
    label: "Potvrda o PDV registraciji",
  },
] as const;

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}
