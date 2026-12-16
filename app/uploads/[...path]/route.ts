import { promises as fs } from "fs";
import { NextResponse } from "next/server";
import { uploadPath } from "@/lib/images";

export const runtime = "nodejs";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

type Context = { params: Promise<{ path: string[] }> };

export async function GET(_req: Request, { params }: Context) {
  const { path: segments } = await params;
  const file = uploadPath(segments);
  if (!file) return new NextResponse("Not found", { status: 404 });

  const ext = file.slice(file.lastIndexOf(".")).toLowerCase();
  try {
    const data = await fs.readFile(file);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
