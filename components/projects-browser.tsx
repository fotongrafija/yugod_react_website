"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ProjectCard from "@/components/project-card";
import ProjectSkeleton from "@/components/project-skeleton";
import { sortProjects } from "@/lib/projects";
import { CATEGORIES, isCategoryId } from "@/lib/site";
import { useProjects } from "@/lib/use-projects";

export default function ProjectsBrowser() {
  const searchParams = useSearchParams();
  const requested = searchParams.get("kategorija") ?? "";
  const active = isCategoryId(requested) ? requested : undefined;
  const state = useProjects();

  const activeLabel = CATEGORIES.find((c) => c.id === active)?.label;
  const projects =
    state.status === "ready"
      ? sortProjects(state.projects.filter((p) => !active || p.category === active))
      : [];

  return (
    <>
      <h2 id="lista-naslov" className="sr-only">
        Lista projekata{activeLabel ? `: ${activeLabel}` : ""}
      </h2>

      <nav aria-label="Filter po kategoriji">
        <ul className="flex flex-wrap gap-3">
          <li>
            <FilterLink href="/izvedeni-projekti/" active={!active}>
              Svi projekti
            </FilterLink>
          </li>
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <FilterLink href={`/izvedeni-projekti/?kategorija=${category.id}`} active={active === category.id}>
                {category.label}
              </FilterLink>
            </li>
          ))}
        </ul>
      </nav>

      {state.status === "loading" && (
        <div className="mt-10">
          <ProjectSkeleton count={6} />
        </div>
      )}

      {state.status === "error" && (
        <p role="alert" className="mt-10 rounded-2xl bg-red-50 p-8 text-red-900">
          Projekti nisu mogli da se učitaju. Osvežite stranicu ili pokušajte kasnije.
        </p>
      )}

      {state.status === "ready" && (
        <>
          <p className="mt-8 text-sm text-stone" aria-live="polite">
            Prikazano projekata: {projects.length}
          </p>
          {projects.length > 0 ? (
            <ul className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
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
        </>
      )}
    </>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
        active ? "bg-forest text-white" : "bg-paper text-forest ring-1 ring-forest/20 hover:bg-forest/10"
      }`}
    >
      {children}
    </Link>
  );
}
