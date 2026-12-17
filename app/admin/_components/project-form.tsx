"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/app/admin/_components/api";
import type { Project } from "@/lib/projects";
import { CATEGORIES } from "@/lib/site";

type Props = {
  project?: Project;
  onSaved: (id: string) => void;
  onDeleted?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
};

const inputClass =
  "w-full rounded-xl border border-forest/20 bg-white px-4 py-3 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/40";

export default function ProjectForm({ project, onSaved, onDeleted, onDirtyChange }: Props) {
  const [title, setTitle] = useState(project?.title ?? "");
  const [category, setCategory] = useState<string>(project?.category ?? CATEGORIES[0].id);
  const [year, setYear] = useState(project?.year ? String(project.year) : "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const dirty =
    title !== (project?.title ?? "") ||
    category !== (project?.category ?? CATEGORIES[0].id) ||
    year !== (project?.year ? String(project.year) : "") ||
    description !== (project?.description ?? "") ||
    featured !== (project?.featured ?? false);

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    const payload = {
      title,
      category,
      year: year.trim() ? Number(year) : null,
      description,
      featured,
    };
    try {
      if (project) {
        await apiRequest("/api/projects.php", {
          method: "POST",
          body: JSON.stringify({ ...payload, action: "update", id: project.id }),
        });
        setStatus({ type: "ok", text: "Izmene su sačuvane." });
        onSaved(project.id);
      } else {
        const data = await apiRequest<{ project: Project }>("/api/projects.php", {
          method: "POST",
          body: JSON.stringify({ ...payload, action: "create" }),
        });
        onSaved(data.project.id);
      }
    } catch (err) {
      setStatus({ type: "error", text: err instanceof Error ? err.message : "Greška pri čuvanju." });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!project) return;
    const confirmed = window.confirm(
      `Da li sigurno želite da obrišete projekat „${project.title}“ i sve njegove fotografije iz administracije?`,
    );
    if (!confirmed) return;
    setBusy(true);
    try {
      await apiRequest("/api/projects.php", {
        method: "POST",
        body: JSON.stringify({ action: "delete", id: project.id }),
      });
      onDeleted?.();
    } catch (err) {
      setStatus({ type: "error", text: err instanceof Error ? err.message : "Brisanje nije uspelo." });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 rounded-2xl bg-paper p-6 ring-1 ring-forest/10 lg:p-8" aria-label={project ? `Podaci o projektu ${project.title}` : "Podaci o novom projektu"}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid gap-2 md:col-span-2">
          <label htmlFor="project-title" className="text-sm font-semibold">
            Naziv projekta <span className="text-red-700" aria-hidden="true">*</span>
          </label>
          <input
            id="project-title"
            className={inputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={2}
            maxLength={140}
            autoComplete="off"
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="project-category" className="text-sm font-semibold">
            Kategorija
          </label>
          <select
            id="project-category"
            className={inputClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-2">
          <label htmlFor="project-year" className="text-sm font-semibold">
            Godina realizacije
          </label>
          <input
            id="project-year"
            className={inputClass}
            type="number"
            inputMode="numeric"
            min={1990}
            max={2100}
            placeholder="npr. 2025"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <label htmlFor="project-description" className="text-sm font-semibold">
            Opis projekta
          </label>
          <textarea
            id="project-description"
            className={`${inputClass} min-h-40 leading-relaxed`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={4000}
            rows={7}
            placeholder="Opišite projekat: prostor, materijale, izazove i rešenja. Prazan red odvaja pasuse."
            aria-describedby="project-description-help"
          />
          <p id="project-description-help" className="text-xs text-stone">
            {description.length} / 4000 karaktera
          </p>
        </div>

        <div className="flex items-center gap-3 md:col-span-2">
          <input
            id="project-featured"
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-5 w-5 accent-forest"
          />
          <label htmlFor="project-featured" className="text-sm font-medium">
            Prikaži na početnoj strani (izdvojeni projekat)
          </label>
        </div>
      </div>

      {status && (
        <p
          role={status.type === "error" ? "alert" : "status"}
          className={`rounded-xl px-4 py-3 text-sm ${
            status.type === "error" ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"
          }`}
        >
          {status.text}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="submit"
          disabled={busy || title.trim().length < 2}
          className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Čuvanje…" : project ? "Sačuvaj izmene" : "Sačuvaj i nastavi na fotografije"}
        </button>
        {project && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="rounded-full border border-red-300 px-6 py-3 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-60"
          >
            Obriši projekat
          </button>
        )}
      </div>
    </form>
  );
}
