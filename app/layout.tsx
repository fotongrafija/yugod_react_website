import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

const display = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--f-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--f-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | Enterijeri po meri`,
    template: "%s | YU-GOD",
  },
  description: SITE.description,
  applicationName: SITE.shortName,
  authors: [{ name: SITE.name }],
  keywords: [
    "enterijer",
    "enterijeri po meri",
    "nameštaj po meri",
    "stolarija",
    "poslovni enterijeri",
    "restorani",
    "stanovi",
    "Zemun",
    "Beograd",
  ],
  alternates: { canonical: "/" },
  icons: {
    icon: "/brand/logo.png",
    apple: "/brand/logo.png",
  },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    url: SITE.url,
    title: `${SITE.name} | ${SITE.slogan}`,
    description: SITE.description,
    images: [{ url: "/projects/sun-moon-and-stars/cover.jpg", alt: "YU-GOD enterijer po meri" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#1f3b2d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sr" className={`${display.variable} ${sans.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
