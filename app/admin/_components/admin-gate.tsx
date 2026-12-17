"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/app/admin/_components/api";
import { AdminDataContext } from "@/app/admin/_components/admin-data";
import AdminDashboard from "@/app/admin/_components/admin-dashboard";
import type { Project } from "@/lib/projects";

export default function AdminGate() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiRequest<{ projects: Project[] }>("/api/projects.php");
      setProjects(data.projects);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Projekti nisu učitani.");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await apiRequest("/api/session.php");
      } catch {
        if (!cancelled) router.replace("/admin/login/");
        return;
      }
      if (!cancelled) await load();
    })();
    return () => {
      cancelled = true;
    };
  }, [router, load]);

  if (!projects) {
    return (
      <p role={error ? "alert" : "status"} className="p-10 text-stone">
        {error ?? "Učitavanje…"}
      </p>
    );
  }

  return (
    <AdminDataContext.Provider value={{ reload: load }}>
      <AdminDashboard projects={projects} />
    </AdminDataContext.Provider>
  );
}
