"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectImage } from "@/lib/projects";

type Props = {
  images: ProjectImage[];
  title: string;
};

export default function ProjectGallery({ images, title }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const isOpen = index !== null;
  const total = images.length;

  function open(i: number, trigger: HTMLElement) {
    triggerRef.current = trigger;
    setIndex(i);
  }

  function close() {
    setIndex(null);
  }

  function step(delta: number) {
    setIndex((current) => {
      if (current === null) return current;
      return (current + delta + total) % total;
    });
  }

  useEffect(() => {
    if (!isOpen) {
      triggerRef.current?.focus();
      return;
    }
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const move = (delta: number) =>
      setIndex((current) =>
        current === null ? current : (current + delta + total) % total,
      );

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIndex(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Tab") {
        const focusable = Array.from(
          document.querySelectorAll<HTMLButtonElement>("[data-lightbox-control]"),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, total]);

  const current = index !== null ? images[index] : null;

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, i) => (
          <li key={`${image.src}-${i}`}>
            <figure className="overflow-hidden rounded-2xl bg-paper ring-1 ring-forest/10">
              <button
                type="button"
                onClick={(event) => open(i, event.currentTarget)}
                aria-haspopup="dialog"
                aria-label={`Otvori fotografiju ${i + 1} od ${total} u galeriji: ${image.alt}`}
                className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-active:scale-105 motion-reduce:transform-none"
                />
              </button>
            </figure>
          </li>
        ))}
      </ul>

      {current && index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galerija fotografija: ${title}`}
          className="fixed inset-0 z-[60] flex flex-col bg-black/95 text-white"
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <p aria-live="polite" className="text-sm font-semibold tracking-wide">
              {index + 1} / {total}
            </p>
            <button
              ref={closeRef}
              type="button"
              data-lightbox-control
              onClick={close}
              aria-label="Zatvori galeriju"
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
            >
              Zatvori ✕
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-16 pb-6">
            <button
              type="button"
              data-lightbox-control
              onClick={() => step(-1)}
              aria-label="Prethodna fotografija"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-4 py-3 text-2xl hover:bg-white/20 sm:left-6"
            >
              <span aria-hidden="true">←</span>
            </button>

            <div className="relative h-full w-full">
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>

            <button
              type="button"
              data-lightbox-control
              onClick={() => step(1)}
              aria-label="Sledeća fotografija"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-4 py-3 text-2xl hover:bg-white/20 sm:right-6"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <p className="px-5 pb-5 text-center text-sm text-white/80">{current.alt}</p>
        </div>
      )}
    </>
  );
}
