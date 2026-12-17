import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { serverError } from "@/lib/api-error";
import { isAdmin } from "@/lib/auth";
import {
  ImageProcessingUnavailableError,
  removeUploadedFile,
  saveProjectImage,
  validateImageFile,
} from "@/lib/images";
import {
  getProject,
  mutateProjectImages,
  type Project,
  type ProjectImage,
} from "@/lib/projects";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

const unauthorized = () =>
  NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });

export async function POST(req: Request, { params }: Context) {
  if (!(await isAdmin())) return unauthorized();

  const { id } = await params;
  const project = await getProject(id);
  if (!project) {
    return NextResponse.json({ error: "Projekat nije pronađen." }, { status: 404 });
  }

  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "Izaberite fotografije." }, { status: 400 });
  }
  if (files.length > 20) {
    return NextResponse.json({ error: "Najviše 20 fotografija odjednom." }, { status: 400 });
  }
  for (const file of files) {
    const problem = validateImageFile(file);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });
  }

  const altText = String(form.get("alt") || "").trim();
  const added: ProjectImage[] = [];
  for (const [index, file] of files.entries()) {
    const alt =
      altText || `${project.title} – fotografija ${project.images.length + index + 1}`;
    try {
      added.push(await saveProjectImage(id, file, alt));
    } catch (error) {
      if (error instanceof ImageProcessingUnavailableError) {
        return NextResponse.json({ error: error.message }, { status: 503 });
      }
      if (error instanceof Error && /unsupported|input|corrupt|bad/i.test(error.message)) {
        return NextResponse.json(
          { error: `Fotografija „${file.name}“ nije ispravna ili je oštećena.` },
          { status: 400 },
        );
      }
      return serverError("otpremanje fotografije", error);
    }
  }

  try {
    const updated = await mutateProjectImages(id, (p) => ({
      ...p,
      images: [...p.images, ...added],
      coverImage: p.coverImage ?? added[0],
    }));
    revalidatePath("/", "layout");
    return NextResponse.json({ project: updated }, { status: 201 });
  } catch (error) {
    return serverError("čuvanje fotografija", error);
  }
}

export async function PATCH(req: Request, { params }: Context) {
  if (!(await isAdmin())) return unauthorized();

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as {
    src?: string;
    alt?: string;
    action?: "cover" | "move-left" | "move-right";
  } | null;
  if (!body?.src) {
    return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  }
  const src = body.src;

  const updated = await mutateProjectImages(id, (p: Project) => {
    const images = [...p.images];
    const index = images.findIndex((img) => img.src === src);
    if (index === -1) return p;

    if (typeof body.alt === "string") {
      images[index] = { ...images[index], alt: body.alt.trim().slice(0, 300) || images[index].alt };
    }
    if (body.action === "move-left" && index > 0) {
      [images[index - 1], images[index]] = [images[index], images[index - 1]];
    }
    if (body.action === "move-right" && index < images.length - 1) {
      [images[index + 1], images[index]] = [images[index], images[index + 1]];
    }
    const coverImage =
      body.action === "cover" ? images[index] : p.coverImage;
    return { ...p, images, coverImage };
  });

  if (!updated) {
    return NextResponse.json({ error: "Projekat nije pronađen." }, { status: 404 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ project: updated });
}

export async function DELETE(req: Request, { params }: Context) {
  if (!(await isAdmin())) return unauthorized();

  const { id } = await params;
  const src = new URL(req.url).searchParams.get("src") || "";
  if (!src) {
    return NextResponse.json({ error: "Nedostaje fotografija." }, { status: 400 });
  }

  const updated = await mutateProjectImages(id, (p) => {
    const images = p.images.filter((img) => img.src !== src);
    const coverImage =
      p.coverImage?.src === src ? (images[0] ?? null) : p.coverImage;
    return { ...p, images, coverImage };
  });
  if (!updated) {
    return NextResponse.json({ error: "Projekat nije pronađen." }, { status: 404 });
  }
  await removeUploadedFile(src);
  revalidatePath("/", "layout");
  return NextResponse.json({ project: updated });
}
