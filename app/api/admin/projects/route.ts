import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { serverError } from "@/lib/api-error";
import { isAdmin } from "@/lib/auth";
import { createProject, validateProjectInput } from "@/lib/projects";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const input = validateProjectInput(body);
  if (typeof input === "string") {
    return NextResponse.json({ error: input }, { status: 400 });
  }

  try {
    const project = await createProject(input);
    revalidatePath("/", "layout");
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return serverError("kreiranje projekta", error);
  }
}
