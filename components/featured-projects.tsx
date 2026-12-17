"use client";

import Link from "next/link";
import ProjectCard from "@/components/project-card";
import ProjectSkeleton from "@/components/project-skeleton";
import { pickFeatured } from "@/lib/projects";
import { useProjects } from "@/lib/use-projects";

export default function FeaturedProjects() {
  const state = useProjects();

  if (state.status === "loading") return <ProjectSkeleton />;
  if (state.status === "error") {
    return (
      <p className="rounded-2xl bg-paper p-8 text-stone ring-1 ring-forest/10">
        Projekti trenutno nisu dostupni.{" "}
        <Link href="/izvedeni-projekti/" className="font-semibold text-forest underline-offset-4 hover:underline">
          Pogledajte sve projekte
        </Link>
      </p>
    );
  }

  return (
    <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {pickFeatured(state.projects).map((project) => (
        <li key={project.id}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
