import { NextResponse } from "next/server";

export function serverError(action: string, error: unknown) {
  console.error(`[admin] ${action} nije uspelo:`, error);
  const detail = process.env.NODE_ENV !== "production" && error instanceof Error ? ` (${error.message})` : "";
  return NextResponse.json(
    { error: `Greška pri akciji „${action}“. Pokušajte ponovo.${detail}` },
    { status: 500 },
  );
}
