import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject } from "@/lib/projects";
import { SITE, categoryLabel } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Projekat nije pronađen" };

  const description =
    project.description.slice(0, 155) ||
    `${project.title} – ${categoryLabel(project.category).toLowerCase()} izrađen po meri u YU-GOD radionici.`;

  return {
    title: project.title,
    description,
    alternates: { canonical: `/izvedeni-projekti/${project.id}` },
    openGraph: {
      type: "article",
      title: `${project.title} | YU-GOD`,
      description,
      url: `/izvedeni-projekti/${project.id}`,
      images: project.coverImage ? [{ url: project.coverImage.src, alt: project.coverImage.alt }] : undefined,
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const images = project.images;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Početna", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "Izvedeni projekti", item: `${SITE.url}/izvedeni-projekti` },
      { "@type": "ListItem", position: 3, name: project.title, item: `${SITE.url}/izvedeni-projekti/${project.id}` },
    ],
  };

  return (
    <>
      <article aria-labelledby="projekat-naslov">
        <header className="border-b border-forest/10 bg-paper">
          <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
            <nav aria-label="Putanja">
              <ol className="flex flex-wrap items-center gap-2 text-sm text-stone">
                <li>
                  <Link href="/" className="underline-offset-4 hover:underline">
                    Početna
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/izvedeni-projekti" className="underline-offset-4 hover:underline">
                    Izvedeni projekti
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-forest">
                  {project.title}
                </li>
              </ol>
            </nav>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              {categoryLabel(project.category)}
              {project.year ? ` · ${project.year}` : ""}
            </p>
            <h1 id="projekat-naslov" className="mt-3 max-w-4xl text-4xl sm:text-6xl">
              {project.title}
            </h1>
            {project.description && (
              <div className="mt-8 max-w-3xl space-y-4 text-lg leading-relaxed text-stone">
                {project.description.split(/\n{2,}/).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </header>

        <section aria-labelledby="galerija-naslov" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <h2 id="galerija-naslov" className="sr-only">
            Galerija projekta {project.title}
          </h2>
          {images.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image, index) => (
                <li key={`${image.src}-${index}`}>
                  <figure className="overflow-hidden rounded-2xl bg-paper ring-1 ring-forest/10">
                    <a
                      href={image.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative block aspect-[4/3] overflow-hidden"
                      aria-label={`Otvori fotografiju u punoj veličini: ${image.alt} (otvara se u novom tabu)`}
                    >
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                      />
                    </a>
                    <figcaption className="sr-only">{image.alt}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-stone">Fotografije za ovaj projekat uskoro stižu.</p>
          )}
        </section>
      </article>

      <section aria-labelledby="sledeci-korak" className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest p-10 text-white md:flex-row md:items-center">
          <div>
            <h2 id="sledeci-korak" className="text-3xl text-white sm:text-4xl">
              Želite sličan enterijer?
            </h2>
            <p className="mt-3 text-white/80">Javite nam se, pa zakažemo merenje prostora.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/kontakt"
              className="inline-flex rounded-full bg-gold px-6 py-3 text-sm font-semibold text-white hover:bg-gold/90"
            >
              Kontakt
            </Link>
            <Link
              href="/izvedeni-projekti"
              className="inline-flex rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white hover:bg-white hover:text-forest"
            >
              Svi projekti
            </Link>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
    </>
  );
}
