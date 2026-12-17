"use client";

import Image from "next/image";
import { useState } from "react";
import { apiRequest } from "@/app/admin/_components/api";
import { useAdminData } from "@/app/admin/_components/admin-data";
import type { Project } from "@/lib/projects";

const ACCEPT = "image/jpeg,image/png,image/webp";

export default function ImageManager({ project }: { project: Project }) {
  const { reload } = useAdminData();
  const [files, setFiles] = useState<FileList | null>(null);
  const [batchAlt, setBatchAlt] = useState("");
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function run(task: () => Promise<unknown>, okText?: string) {
    setBusy(true);
    setStatus(null);
    try {
      await task();
      if (okText) setStatus({ type: "ok", text: okText });
      await reload();
    } catch (err) {
      setStatus({ type: "error", text: err instanceof Error ? err.message : "Došlo je do greške." });
    } finally {
      setBusy(false);
    }
  }

  function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!files || files.length === 0) {
      setStatus({ type: "error", text: "Izaberite bar jednu fotografiju." });
      return;
    }
    const formElement = event.currentTarget;
    const form = new FormData();
    form.append("action", "upload");
    form.append("id", project.id);
    Array.from(files).forEach((file) => form.append("files[]", file));
    form.append("alt", batchAlt);
    run(
      async () => {
        await apiRequest("/api/images.php", { method: "POST", body: form });
        setFiles(null);
        setBatchAlt("");
        formElement.reset();
      },
      `Otpremljeno: ${files.length} fotografija.`,
    );
  }

  function sendImageAction(action: string, src: string, alt?: string) {
    const form = new FormData();
    form.append("action", action);
    form.append("id", project.id);
    form.append("src", src);
    if (alt !== undefined) form.append("alt", alt);
    return apiRequest("/api/images.php", { method: "POST", body: form });
  }

  function patchImage(src: string, body: { action?: string; alt?: string }, okText?: string) {
    run(() => sendImageAction(body.action ?? "alt", src, body.alt), okText);
  }

  function removeImage(src: string) {
    if (!window.confirm("Da li sigurno želite da uklonite ovu fotografiju?")) return;
    run(() => sendImageAction("delete", src), "Fotografija je uklonjena.");
  }

  return (
    <section aria-labelledby="fotografije-naslov" className="grid gap-6 rounded-2xl bg-paper p-6 ring-1 ring-forest/10 lg:p-8">
      <div>
        <h2 id="fotografije-naslov" className="text-2xl">Fotografije</h2>
        <p className="mt-2 text-sm text-stone">
          Prva fotografija u nizu je naslovna, osim ako je ne promenite dugmetom „Naslovna“. Alt tekst unesite za svaku sliku da bi pretraživači i čitači ekrana razumeli šta prikazuje.
        </p>
      </div>

      <form onSubmit={upload} className="grid gap-4 rounded-xl bg-cream p-5 md:grid-cols-[1fr_1fr_auto] md:items-end" aria-label="Otpremanje fotografija">
        <div className="grid gap-2">
          <label htmlFor="upload-files" className="text-sm font-semibold">
            Fotografije (JPG, PNG ili WebP, do 15 MB)
          </label>
          <input
            id="upload-files"
            type="file"
            accept={ACCEPT}
            multiple
            onChange={(e) => setFiles(e.target.files)}
            className="text-sm file:mr-4 file:rounded-full file:border-0 file:bg-forest file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-forest-deep"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="upload-alt" className="text-sm font-semibold">
            Alt tekst (opciono, za sve nove)
          </label>
          <input
            id="upload-alt"
            type="text"
            value={batchAlt}
            onChange={(e) => setBatchAlt(e.target.value)}
            maxLength={300}
            placeholder={`npr. ${project.title}, dnevna soba`}
            className="rounded-xl border border-forest/20 bg-white px-4 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={busy || !files}
          className="rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-white hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Otpremanje…" : "Otpremi"}
        </button>
      </form>

      {status && (
        <p role={status.type === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${status.type === "error" ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"}`}>
          {status.text}
        </p>
      )}

      {project.images.length === 0 ? (
        <p className="text-stone">Projekat još nema fotografija.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {project.images.map((image, index) => {
            const isCover = project.coverImage?.src === image.src;
            const alt = altDrafts[image.src] ?? image.alt;
            return (
              <li key={image.src} className="flex flex-col gap-3 rounded-xl bg-white p-3 ring-1 ring-forest/10">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cream">
                  <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
                  {isCover && (
                    <span className="absolute left-2 top-2 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-white">
                      Naslovna
                    </span>
                  )}
                </div>
                <div className="grid gap-1">
                  <label htmlFor={`alt-${index}`} className="text-xs font-semibold text-stone">
                    Alt tekst, fotografija {index + 1}
                  </label>
                  <input
                    id={`alt-${index}`}
                    type="text"
                    value={alt}
                    maxLength={300}
                    onChange={(e) => setAltDrafts((d) => ({ ...d, [image.src]: e.target.value }))}
                    onBlur={() => {
                      if (alt.trim() && alt !== image.alt) {
                        patchImage(image.src, { alt }, "Alt tekst je sačuvan.");
                      }
                    }}
                    className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {!isCover && (
                    <button type="button" disabled={busy} onClick={() => patchImage(image.src, { action: "cover" }, "Naslovna fotografija je promenjena.")} className="rounded-full bg-forest/10 px-3 py-1.5 text-forest hover:bg-forest/20 disabled:opacity-60">
                      Postavi kao naslovnu
                    </button>
                  )}
                  <button type="button" disabled={busy || index === 0} onClick={() => patchImage(image.src, { action: "move-left" })} aria-label={`Pomeri fotografiju ${index + 1} levo`} className="rounded-full bg-forest/10 px-3 py-1.5 text-forest hover:bg-forest/20 disabled:opacity-40">
                    ← Levo
                  </button>
                  <button type="button" disabled={busy || index === project.images.length - 1} onClick={() => patchImage(image.src, { action: "move-right" })} aria-label={`Pomeri fotografiju ${index + 1} desno`} className="rounded-full bg-forest/10 px-3 py-1.5 text-forest hover:bg-forest/20 disabled:opacity-40">
                    Desno →
                  </button>
                  <button type="button" disabled={busy} onClick={() => removeImage(image.src)} aria-label={`Ukloni fotografiju ${index + 1}`} className="rounded-full bg-red-50 px-3 py-1.5 text-red-800 hover:bg-red-100 disabled:opacity-60">
                    Ukloni
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
