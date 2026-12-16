import { promises as fs } from "fs";
import path from "path";
import { CATEGORIES, type CategoryId } from "@/lib/site";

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

type ProjectsFile = { projects: Project[] };

const DATA_FILE = path.join(process.cwd(), "data", "projects.json");

let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

async function readFile(): Promise<ProjectsFile> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as ProjectsFile;
    return { projects: Array.isArray(parsed.projects) ? parsed.projects : [] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { projects: [] };
    }
    throw error;
  }
}

async function writeFile(data: ProjectsFile) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, DATA_FILE);
}

function sortProjects(list: Project[]) {
  return [...list].sort((a, b) => {
    if (a.year !== b.year) {
      if (a.year === null) return 1;
      if (b.year === null) return -1;
      return b.year - a.year;
    }
    return a.title.localeCompare(b.title, "sr");
  });
}

export async function getProjects(category?: CategoryId): Promise<Project[]> {
  const { projects } = await readFile();
  const filtered = category
    ? projects.filter((p) => p.category === category)
    : projects;
  return sortProjects(filtered);
}

export async function getProject(id: string): Promise<Project | null> {
  const { projects } = await readFile();
  return projects.find((p) => p.id === id) ?? null;
}

export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  const projects = await getProjects();
  const featured = projects.filter((p) => p.featured);
  return (featured.length ? featured : projects).slice(0, limit);
}

export function slugify(input: string) {
  const map: Record<string, string> = {
    č: "c",
    ć: "c",
    š: "s",
    ž: "z",
    đ: "dj",
    Č: "c",
    Ć: "c",
    Š: "s",
    Ž: "z",
    Đ: "dj",
  };
  const base = input
    .replace(/[čćšžđČĆŠŽĐ]/g, (ch) => map[ch] ?? ch)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " i ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base || "projekat";
}

export function isCategory(value: string): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

export type ProjectInput = {
  title: string;
  category: CategoryId;
  year: number | null;
  description: string;
  featured: boolean;
};

export function validateProjectInput(input: unknown): ProjectInput | string {
  if (!input || typeof input !== "object") return "Neispravan zahtev.";
  const body = input as Record<string, unknown>;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const category = typeof body.category === "string" ? body.category : "";
  const yearRaw = body.year;
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const featured = body.featured === true;

  if (title.length < 2 || title.length > 140) {
    return "Naziv projekta mora imati između 2 i 140 karaktera.";
  }
  if (!isCategory(category)) {
    return "Izaberite kategoriju projekta.";
  }
  let year: number | null = null;
  if (yearRaw !== null && yearRaw !== "" && yearRaw !== undefined) {
    const parsed = Number(yearRaw);
    if (!Number.isInteger(parsed) || parsed < 1990 || parsed > 2100) {
      return "Godina mora biti između 1990 i 2100.";
    }
    year = parsed;
  }
  if (description.length > 4000) {
    return "Opis može imati najviše 4000 karaktera.";
  }
  return { title, category, year, description, featured };
}

export async function createProject(input: ProjectInput): Promise<Project> {
  return withLock(async () => {
    const data = await readFile();
    const base = slugify(input.title);
    let id = base;
    let n = 2;
    while (data.projects.some((p) => p.id === id)) {
      id = `${base}-${n++}`;
    }
    const project: Project = {
      id,
      ...input,
      coverImage: null,
      images: [],
    };
    data.projects.push(project);
    await writeFile(data);
    return project;
  });
}

export async function updateProject(
  id: string,
  patch: Partial<ProjectInput>,
): Promise<Project | null> {
  return withLock(async () => {
    const data = await readFile();
    const index = data.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;
    data.projects[index] = { ...data.projects[index], ...patch };
    await writeFile(data);
    return data.projects[index];
  });
}

export async function mutateProjectImages(
  id: string,
  mutate: (project: Project) => Project,
): Promise<Project | null> {
  return withLock(async () => {
    const data = await readFile();
    const index = data.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;
    data.projects[index] = mutate(data.projects[index]);
    await writeFile(data);
    return data.projects[index];
  });
}

export async function deleteProject(id: string): Promise<Project | null> {
  return withLock(async () => {
    const data = await readFile();
    const project = data.projects.find((p) => p.id === id) ?? null;
    if (!project) return null;
    data.projects = data.projects.filter((p) => p.id !== id);
    await writeFile(data);
    return project;
  });
}
