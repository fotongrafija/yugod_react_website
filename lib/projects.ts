import type { CategoryId } from "@/lib/site";

export type ProjectImage = {
  src: string;
  alt: string;
};

export type Project = {
  id: string;
  title: string;
  category: CategoryId;
  year: number | null;
  description: string;
  featured: boolean;
  coverImage: ProjectImage | null;
  images: ProjectImage[];
};

export function sortProjects(list: Project[]) {
  return [...list].sort((a, b) => {
    if (a.year !== b.year) {
      if (a.year === null) return 1;
      if (b.year === null) return -1;
      return b.year - a.year;
    }
    return a.title.localeCompare(b.title, "sr");
  });
}

export function pickFeatured(list: Project[], limit = 3): Project[] {
  const sorted = sortProjects(list);
  const featured = sorted.filter((p) => p.featured);
  return (featured.length ? featured : sorted).slice(0, limit);
}
