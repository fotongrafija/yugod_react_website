"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "@/app/admin/_components/api";
import ImageManager from "@/app/admin/_components/image-manager";
import ProjectForm from "@/app/admin/_components/project-form";
import type { Project } from "@/lib/projects";
import { categoryLabel } from "@/lib/site";

export default function AdminDashboard({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id ?? null);
  const [creating, setCreating] = useState(false);

  const selected = creating ? null : (projects.find((p) => p.id === selectedId) ?? null);

  async function logout() {
    await apiRequest("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  function startCreating() {
    setCreating(true);
    setSelectedId(null);
  }

  function handleSaved(id: string) {
    setCreating(false);
    setSelectedId(id);
    router.refresh();
  }

  function handleDeleted() {
    setSelectedId(null);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-forest/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">YU-GOD administracija</p>
          <h1 className="mt-1 text-4xl">Izvedeni projekti</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/izvedeni-projekti"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-forest/20 px-5 py-2.5 text-sm font-semibold text-forest hover:bg-forest/10"
            aria-label="Pogledaj javnu stranicu projekata (otvara se u novom tabu)"
          >
            Pogledaj sajt
          </Link>
          <button
            type="button"
            onClick={startCreating}
            className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-white hover:bg-gold/90"
          >
            + Novi projekat
          </button>
          <button
            type="button"
            onClick={logout}
            className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
          >
            Odjava
          </button>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[300px_1fr]">
        <nav aria-label="Lista projekata" className="lg:sticky lg:top-6 lg:self-start">
          <ul className="grid max-h-[75vh] gap-2 overflow-y-auto pr-1">
            {projects.map((project) => {
              const active = !creating && project.id === selectedId;
              return (
                <li key={project.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setCreating(false);
                      setSelectedId(project.id);
                    }}
                    aria-current={active ? "true" : undefined}
                    className={`w-full rounded-xl px-4 py-3 text-left transition-colors ${
                      active ? "bg-forest text-white" : "bg-paper text-ink ring-1 ring-forest/10 hover:bg-forest/5"
                    }`}
                  >
                    <span className="block font-semibold">{project.title}</span>
                    <span className={`block text-xs ${active ? "text-white/75" : "text-stone"}`}>
                      {categoryLabel(project.category)}
                      {project.year ? ` · ${project.year}` : ""} · {project.images.length} foto
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <section aria-labelledby="editor-naslov" className="min-w-0 space-y-10">
          {creating ? (
            <>
              <h2 id="editor-naslov" className="text-3xl">Novi projekat</h2>
              <p className="text-stone">
                Prvo sačuvajte osnovne podatke, a zatim ćete moći da dodate fotografije.
              </p>
              <ProjectForm key="new" onSaved={handleSaved} />
            </>
          ) : selected ? (
            <>
              <h2 id="editor-naslov" className="text-3xl">
                Uređivanje: {selected.title}
              </h2>
              <ProjectForm key={selected.id} project={selected} onSaved={() => router.refresh()} onDeleted={handleDeleted} />
              <ImageManager key={selected.id} project={selected} />
            </>
          ) : (
            <div className="rounded-2xl bg-paper p-10 text-center ring-1 ring-forest/10">
              <h2 id="editor-naslov" className="text-2xl">Nema izabranog projekta</h2>
              <p className="mt-3 text-stone">Izaberite projekat sa leve strane ili kreirajte novi.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
