"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/lib/projects";

type State =
  | { status: "loading"; projects: null }
  | { status: "ready"; projects: Project[] }
  | { status: "error"; projects: null };

export function useProjects(): State {
  const [state, setState] = useState<State>({ status: "loading", projects: null });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/projects.php", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Projekti nisu učitani.");
        return response.json() as Promise<{ projects: Project[] }>;
      })
      .then((data) => {
        if (!cancelled) setState({ status: "ready", projects: data.projects });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", projects: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
