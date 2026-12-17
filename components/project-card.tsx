import Image from "next/image";
import Link from "next/link";
import { categoryLabel } from "@/lib/site";
import type { Project } from "@/lib/projects";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-paper shadow-sm ring-1 ring-forest/10 transition-shadow hover:shadow-lg">
      <Link
        href={`/izvedeni-projekti/${project.id}/`}
        className="flex h-full flex-col rounded-2xl"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-gold-soft/40">
          {project.coverImage ? (
            <Image
              src={project.coverImage.src}
              alt={project.coverImage.alt}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
              className="object-cover transition-transform duration-500 group-active:scale-105 motion-reduce:transform-none"
            />
          ) : (
            <span className="flex h-full items-center justify-center font-display text-2xl text-forest/60">
              {project.title}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            {categoryLabel(project.category)}
            {project.year ? ` · ${project.year}` : ""}
          </p>
          <h3 className="font-display text-2xl leading-snug text-forest">{project.title}</h3>
          <span className="mt-auto pt-3 text-sm font-semibold text-forest underline-offset-4 group-hover:underline">
            Pogledajte projekat
            <span className="sr-only"> – {project.title}</span>
            <span aria-hidden="true"> →</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
