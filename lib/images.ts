import { promises as fs } from "fs";
import path from "path";
import type { ProjectImage } from "@/lib/projects";

const MAX_BYTES = 15 * 1024 * 1024;
const MAX_SIDE = 1400;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const STORAGE_DIR = path.join(process.cwd(), "storage", "uploads");
export const UPLOAD_PREFIX = "/uploads/";

export class ImageProcessingUnavailableError extends Error {}

async function loadSharp() {
  try {
    return (await import("sharp")).default;
  } catch (error) {
    throw new ImageProcessingUnavailableError(
      "Obrada fotografija nije dostupna na ovoj verziji Node.js-a. Pokrenite sajt sa Node.js 22 ili novijim.",
      { cause: error },
    );
  }
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED.has(file.type)) return "Dozvoljeni formati su JPG, PNG i WebP.";
  if (file.size > MAX_BYTES) return "Fotografija može imati najviše 15 MB.";
  return null;
}

export async function saveProjectImage(
  projectId: string,
  file: File,
  alt: string,
): Promise<ProjectImage> {
  const sharp = await loadSharp();
  const input = Buffer.from(await file.arrayBuffer());
  const output = await sharp(input, { failOn: "none" })
    .rotate()
    .resize({
      width: MAX_SIDE,
      height: MAX_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();

  const dir = path.join(STORAGE_DIR, projectId);
  await fs.mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  await fs.writeFile(path.join(dir, name), output);

  return {
    src: `${UPLOAD_PREFIX}${projectId}/${name}`,
    alt,
  };
}

export function uploadPath(segments: string[]): string | null {
  if (segments.length === 0) return null;
  if (segments.some((s) => !/^[a-zA-Z0-9._-]+$/.test(s) || s === "." || s === "..")) return null;
  return path.join(STORAGE_DIR, ...segments);
}

export async function removeUploadedFile(src: string) {
  if (!src.startsWith(UPLOAD_PREFIX)) return;
  const target = uploadPath(src.slice(UPLOAD_PREFIX.length).split("/"));
  if (!target) return;
  await fs.rm(target, { force: true });
}

export async function removeProjectUploads(projectId: string) {
  if (!/^[a-z0-9-]+$/.test(projectId)) return;
  await fs.rm(path.join(STORAGE_DIR, projectId), {
    recursive: true,
    force: true,
  });
}
