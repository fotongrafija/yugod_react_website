import type { MetadataRoute } from "next";
import { loadSeedProjects } from "@/lib/projects-seed";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await loadSeedProjects();
  const staticRoutes = ["/", "/o-nama/", "/izvedeni-projekti/", "/saradnici/", "/proizvodni-pogon/", "/kontakt/"];

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE.url}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "/" ? 1 : 0.8,
    })),
    ...projects.map((project) => ({
      url: `${SITE.url}/izvedeni-projekti/${project.id}/`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
