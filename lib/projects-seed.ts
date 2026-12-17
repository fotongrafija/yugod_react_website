import { promises as fs } from "fs";
import path from "path";
import type { Project } from "@/lib/projects";

// Čita početni skup projekata tokom `next build` (za generisanje stranica i sitemap-a).
// Sajt u pregledaču uvek uzima aktuelne podatke iz api/projects.php.
export async function loadSeedProjects(): Promise<Project[]> {
  const file = path.join(process.cwd(), "public", "api", "seed", "projects.json");
  const raw = await fs.readFile(file, "utf8");
  return (JSON.parse(raw) as { projects: Project[] }).projects;
}
