import type { Metadata } from "next";
import ProjectDetail from "@/components/project-detail";
import { loadSeedProjects } from "@/lib/projects-seed";
import { categoryLabel } from "@/lib/site";

// Ruta za sve projekte. Stranica se čita u pregledaču, pa nove projekte
// .htaccess prosleđuje na stranicu "_" (vidi public/.htaccess).
export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await loadSeedProjects();
  return [...projects.map((p) => ({ slug: p.id })), { slug: "_" }];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await loadSeedProjects()).find((p) => p.id === slug);
  if (!project) {
    return { title: "Izvedeni projekat", alternates: { canonical: "/izvedeni-projekti/" } };
  }
  const description =
    project.description.slice(0, 155) ||
    `${project.title} – ${categoryLabel(project.category).toLowerCase()} izrađen po meri u YU-GOD radionici.`;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/izvedeni-projekti/${project.id}/` },
    openGraph: {
      type: "article",
      title: `${project.title} | YU-GOD`,
      description,
      url: `/izvedeni-projekti/${project.id}/`,
      images: project.coverImage ? [{ url: project.coverImage.src, alt: project.coverImage.alt }] : undefined,
    },
  };
}

export default function ProjectPage() {
  return <ProjectDetail />;
}
