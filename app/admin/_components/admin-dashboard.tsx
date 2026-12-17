"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/app/admin/_components/api";
import { useAdminData } from "@/app/admin/_components/admin-data";
import ImageManager from "@/app/admin/_components/image-manager";
import ProjectForm from "@/app/admin/_components/project-form";
import type { Project } from "@/lib/projects";
import { CATEGORIES, categoryLabel } from "@/lib/site";

const PARAM = "projekat";
type Panel = "podaci" | "fotografije";

const UNSAVED_MESSAGE = "Imate nesačuvane izmene. Da li želite da ih odbacite?";

export default function AdminDashboard({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const { reload } = useAdminData();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get(PARAM);

  const [creating, setCreating] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [panel, setPanel] = useState<Panel>("podaci");

  const sorted = useMemo(
    () => [...projects].sort((a, b) => a.title.localeCompare(b.title, "sr")),
    [projects],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter(
      (p) =>
        (!categoryFilter || p.category === categoryFilter) &&
        (!q || p.title.toLowerCase().includes(q)),
    );
  }, [sorted, query, categoryFilter]);

  const selected = creating ? null : (projects.find((p) => p.id === selectedId) ?? null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function confirmLeave() {
    return !dirty || window.confirm(UNSAVED_MESSAGE);
  }

  function select(id: string | null) {
    if (!confirmLeave()) return;
    setDirty(false);
    setCreating(false);
    setPanel("podaci");
    const params = new URLSearchParams(searchParams.toString());
    if (id) params.set(PARAM, id);
    else params.delete(PARAM);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function startCreating() {
    if (!confirmLeave()) return;
    setDirty(false);
    setCreating(true);
    router.replace(pathname, { scroll: false });
  }

  async function logout() {
    if (!confirmLeave()) return;
    await apiRequest("/api/logout.php", { method: "POST" });
    router.replace("/admin/login/");
  }

  function handleSaved(id: string) {
    setDirty(false);
    setCreating(false);
    const params = new URLSearchParams(searchParams.toString());
    params.set(PARAM, id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    void reload();
  }

  function handleDeleted() {
    setDirty(false);
    const params = new URLSearchParams(searchParams.toString());
    params.delete(PARAM);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    void reload();
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-forest/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">YU-GOD administracija</p>
          <h1 className="mt-1 text-4xl">Izvedeni projekti</h1>
          <p className="mt-2 text-sm text-stone">Ukupno projekata: {projects.length}</p>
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

      <div className="mt-10 grid gap-8 lg:grid-cols-[320px_1fr]">
        <nav aria-label="Lista projekata" className="lg:sticky lg:top-6 lg:self-start">
          <div className="mb-4 grid gap-3">
            <label htmlFor="admin-search" className="sr-only">
              Pretraga projekata po nazivu
            </label>
            <input
              id="admin-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pretraga po nazivu"
              className="rounded-xl border border-forest/20 bg-white px-4 py-2.5 text-sm"
            />
            <label htmlFor="admin-category" className="sr-only">
              Filter po kategoriji
            </label>
            <select
              id="admin-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-forest/20 bg-white px-4 py-2.5 text-sm"
            >
              <option value="">Sve kategorije</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-stone" aria-live="polite">
              Prikazano: {visible.length} od {projects.length}
            </p>
          </div>

          <ul className="grid max-h-[68vh] gap-2 overflow-y-auto pr-1">
            {visible.map((project) => {
              const active = !creating && project.id === selectedId;
              return (
                <li key={project.id}>
                  <button
                    type="button"
                    onClick={() => select(project.id)}
                    aria-current={active ? "true" : undefined}
                    className={`w-full rounded-xl px-4 py-3 text-left transition-colors ${
                      active ? "bg-forest text-white" : "bg-paper text-ink ring-1 ring-forest/10 hover:bg-forest/5"
                    }`}
                  >
                    <span className="block font-semibold">{project.title}</span>
                    <span className={`block text-xs ${active ? "text-white/75" : "text-stone"}`}>
                      {categoryLabel(project.category)}
                      {project.year ? ` · ${project.year}` : ""} · {project.images.length} foto
                      {project.featured ? " · na početnoj" : ""}
                    </span>
                  </button>
                </li>
              );
            })}
            {visible.length === 0 && (
              <li className="rounded-xl bg-paper p-4 text-sm text-stone ring-1 ring-forest/10">
                Nema projekata za zadati filter.
              </li>
            )}
          </ul>
        </nav>

        <section aria-labelledby="editor-naslov" className="min-w-0 space-y-10">
          {creating ? (
            <>
              <h2 id="editor-naslov" className="text-3xl">Novi projekat</h2>
              <p className="text-stone">
                Prvo sačuvajte osnovne podatke, a zatim ćete moći da dodate fotografije.
              </p>
              <ProjectForm key="new" onSaved={handleSaved} onDirtyChange={setDirty} />
            </>
          ) : selected ? (
            <>
              <h2 id="editor-naslov" className="text-3xl">
                Uređivanje: {selected.title}
              </h2>
              {dirty && (
                <p role="status" className="rounded-xl bg-gold-soft px-4 py-3 text-sm text-ink">
                  Imate nesačuvane izmene.
                </p>
              )}
              <div role="tablist" aria-label="Deo za uređivanje projekta" className="flex gap-2 border-b border-forest/10">
                {(
                  [
                    { id: "podaci", label: "Podaci o projektu" },
                    { id: "fotografije", label: `Fotografije (${selected.images.length})` },
                  ] as const
                ).map((tab) => {
                  const active = panel === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={active}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => setPanel(tab.id)}
                      className={`-mb-px rounded-t-xl border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                        active
                          ? "border-gold text-forest"
                          : "border-transparent text-stone hover:text-forest"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <div role="tabpanel" id={`panel-${panel}`} aria-labelledby={`tab-${panel}`}>
                {panel === "podaci" ? (
                  <ProjectForm
                    key={selected.id}
                    project={selected}
                    onSaved={() => handleSaved(selected.id)}
                    onDeleted={handleDeleted}
                    onDirtyChange={setDirty}
                  />
                ) : (
                  <ImageManager key={selected.id} project={selected} />
                )}
              </div>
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
