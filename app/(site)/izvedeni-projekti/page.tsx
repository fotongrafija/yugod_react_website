import type { Metadata } from "next";
import { Suspense } from "react";
import PageHero from "@/components/page-hero";
import ProjectsBrowser from "@/components/projects-browser";

export const metadata: Metadata = {
  title: "Izvedeni projekti",
  description:
    "Pogledajte izvedene projekte YU-GOD-a: poslovni prostori, restorani, stanovi i specijalni nameštaj po meri.",
  alternates: { canonical: "/izvedeni-projekti/" },
};

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Reference"
        title="Izvedeni projekti"
        lead="Svaki projekat je rezultat dogovora, precizne izrade i pažljive montaže. Izaberite kategoriju ili pregledajte sve reference."
      />
      <section aria-labelledby="lista-naslov" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <Suspense fallback={null}>
          <ProjectsBrowser />
        </Suspense>
      </section>
    </>
  );
}
