"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ProjectGallery from "@/components/project-gallery";
import ProjectSkeleton from "@/components/project-skeleton";
import type { Project } from "@/lib/projects";
import { SITE, categoryLabel } from "@/lib/site";
import { useProjects } from "@/lib/use-projects";

function slugFromPath(pathname: string) {
  return pathname.split("/").filter(Boolean).pop() ?? "";
}

export default function ProjectDetail() {
  const pathname = usePathname();
  const slug = slugFromPath(pathname);
  const state = useProjects();

  if (state.status === "loading") {
    return (
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <ProjectSkeleton count={3} />
      </section>
    );
  }

  const project: Project | undefined =
    state.status === "ready" ? state.projects.find((p) => p.id === slug) : undefined;

  if (!project) {
    return (
      <section className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-start justify-center gap-6 px-5 py-24">
        <h1 className="text-4xl">Projekat nije pronađen</h1>
        <p className="text-lg leading-relaxed text-stone">
          {state.status === "error"
            ? "Projekat trenutno nije moguće učitati. Osvežite stranicu ili pokušajte kasnije."
            : "Ovaj projekat ne postoji ili je uklonjen."}
        </p>
        <Link href="/izvedeni-projekti/" className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-deep">
          Svi izvedeni projekti
        </Link>
      </section>
    );
  }

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Početna", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "Izvedeni projekti", item: `${SITE.url}/izvedeni-projekti/` },
      { "@type": "ListItem", position: 3, name: project.title, item: `${SITE.url}/izvedeni-projekti/${project.id}/` },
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
                  <Link href="/" className="underline-offset-4 hover:underline">Početna</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/izvedeni-projekti/" className="underline-offset-4 hover:underline">Izvedeni projekti</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-forest">{project.title}</li>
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
          <h2 id="galerija-naslov" className="sr-only">Galerija projekta {project.title}</h2>
          {project.images.length > 0 ? (
            <ProjectGallery images={project.images} title={project.title} />
          ) : (
            <p className="text-stone">Fotografije za ovaj projekat uskoro stižu.</p>
          )}
        </section>
      </article>

      <section aria-labelledby="sledeci-korak" className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest p-10 text-white md:flex-row md:items-center">
          <div>
            <h2 id="sledeci-korak" className="text-3xl text-white sm:text-4xl">Želite sličan enterijer?</h2>
            <p className="mt-3 text-white/80">Javite nam se, pa zakažemo merenje prostora.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/kontakt/" className="inline-flex rounded-full bg-gold px-6 py-3 text-sm font-semibold text-white hover:bg-gold/90">
              Kontakt
            </Link>
            <Link href="/izvedeni-projekti/" className="inline-flex rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white hover:bg-white hover:text-forest">
              Svi projekti
            </Link>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
    </>
  );
}
