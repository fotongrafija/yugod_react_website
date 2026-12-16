import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { serverError } from "@/lib/api-error";
import { isAdmin } from "@/lib/auth";
import { removeProjectUploads } from "@/lib/images";
import {
  deleteProject,
  updateProject,
  validateProjectInput,
} from "@/lib/projects";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Context) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const input = validateProjectInput(body);
  if (typeof input === "string") {
    return NextResponse.json({ error: input }, { status: 400 });
  }

  try {
    const project = await updateProject(id, input);
    if (!project) {
      return NextResponse.json({ error: "Projekat nije pronađen." }, { status: 404 });
    }
    revalidatePath("/", "layout");
    return NextResponse.json({ project });
  } catch (error) {
    return serverError("čuvanje projekta", error);
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });
  }

  const { id } = await params;
  try {
    const removed = await deleteProject(id);
    if (!removed) {
      return NextResponse.json({ error: "Projekat nije pronađen." }, { status: 404 });
    }
    await removeProjectUploads(id);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("brisanje projekta", error);
  }
}
