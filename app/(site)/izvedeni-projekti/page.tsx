import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/page-hero";
import ProjectCard from "@/components/project-card";
import { getProjects, isCategory } from "@/lib/projects";
import { CATEGORIES } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Izvedeni projekti",
  description:
    "Pogledajte izvedene projekte YU-GOD-a: poslovni prostori, restorani, stanovi i specijalni nameštaj po meri.",
  alternates: { canonical: "/izvedeni-projekti" },
};

type Props = {
  searchParams: Promise<{ kategorija?: string }>;
};

export default async function ProjectsPage({ searchParams }: Props) {
  const { kategorija } = await searchParams;
  const active = kategorija && isCategory(kategorija) ? kategorija : undefined;
  const projects = await getProjects(active);
  const activeLabel = CATEGORIES.find((c) => c.id === active)?.label;

  return (
    <>
      <PageHero
        eyebrow="Reference"
        title="Izvedeni projekti"
        lead="Svaki projekat je rezultat dogovora, precizne izrade i pažljive montaže. Izaberite kategoriju ili pregledajte sve reference."
      />

      <section aria-labelledby="lista-naslov" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <h2 id="lista-naslov" className="sr-only">
          Lista projekata{activeLabel ? `: ${activeLabel}` : ""}
        </h2>

        <nav aria-label="Filter po kategoriji">
          <ul className="flex flex-wrap gap-3">
            <li>
              <FilterLink href="/izvedeni-projekti" active={!active}>
                Svi projekti
              </FilterLink>
            </li>
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <FilterLink
                  href={`/izvedeni-projekti?kategorija=${category.id}`}
                  active={active === category.id}
                >
                  {category.label}
                </FilterLink>
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-8 text-sm text-stone" aria-live="polite">
          Prikazano projekata: {projects.length}
        </p>

        {projects.length > 0 ? (
          <ul className="mt-6 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-12 rounded-2xl bg-paper p-10 text-center text-stone ring-1 ring-forest/10">
            Trenutno nema projekata u ovoj kategoriji.
          </p>
        )}
      </section>
    </>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
        active
          ? "bg-forest text-white"
          : "bg-paper text-forest ring-1 ring-forest/20 hover:bg-forest/10"
      }`}
    >
      {children}
    </Link>
  );
}
