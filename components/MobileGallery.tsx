import type { ProjectStoryItem } from "@/lib/site-data";
import Image from "next/image";
import { useRef, useState } from "react";
import { FiMaximize2, FiX } from "react-icons/fi";

type Photo = Extract<ProjectStoryItem, { type: "image" }>;

export default function MobileGallery({ title, photos }: {
  title: string;
  photos: readonly Photo[];
}) {
  const strip = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const slides = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function goTo(rail: HTMLDivElement | null, index: number, smooth = false) {
    const slide = rail?.children[index];
    if (!rail || !(slide instanceof HTMLElement)) return;
    rail.scrollTo({
      left: slide.offsetLeft - (rail.clientWidth - slide.clientWidth) / 2,
      behavior: smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "smooth" : "instant",
    });
    setActive(index);
  }

  function track(rail: HTMLDivElement) {
    const center = rail.scrollLeft + rail.clientWidth / 2;
    const index = Array.from(rail.children).findIndex(
      (slide) => slide instanceof HTMLElement && slide.offsetLeft + slide.offsetWidth > center,
    );
    if (index >= 0) setActive(index);
  }

  function indicators(expanded: boolean) {
    return (
      <div className="flex justify-center">
        {photos.map((photo, index) => (
          <button
            key={photo.source}
            type="button"
            className="grid h-11 w-7 place-items-center"
            aria-label={`Show photo ${index + 1} of ${photos.length}`}
            aria-current={active === index ? "true" : undefined}
            onClick={() => goTo(expanded ? slides.current : strip.current, index, true)}
          >
            <span className={`h-1.5 rounded-full transition-all ${active === index ? "w-4 bg-accent" : "w-1.5 bg-white/30"}`} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <section aria-label={`${title} screenshots`} aria-roledescription="carousel">
      <div
        ref={strip}
        className="relative flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none]"
        onScroll={(event) => {
          if (!viewer.current?.open) track(event.currentTarget);
        }}
      >
        {photos.map((photo, index) => (
          <button
            key={photo.source}
            type="button"
            className="relative aspect-[1366/645] w-[calc(100vw-3.5rem)] shrink-0 snap-center snap-always overflow-hidden rounded-2xl bg-black outline-offset-[-3px]"
            aria-label={`Expand ${photo.alt}`}
            onClick={() => {
              viewer.current?.showModal();
              goTo(slides.current, index);
            }}
          >
            <Image src={photo.source} alt={photo.alt} fill sizes="92vw" className="object-cover" />
            <span className="absolute right-2 bottom-2 rounded-full bg-black/65 p-2 text-white">
              <FiMaximize2 size={14} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      {indicators(false)}
      <p className="px-5 text-center text-sm text-white/70" aria-live="polite">
        {photos[active].caption}
      </p>
      <dialog
        ref={viewer}
        aria-label={`${title} photo viewer`}
        className="project-viewer fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-black text-white backdrop:bg-black"
        onClose={() => goTo(strip.current, active)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          goTo(slides.current, active + (event.key === "ArrowLeft" ? -1 : 1));
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-2">
            <span className="text-sm">{title} · {active + 1} of {photos.length}</span>
            <button type="button" className="grid size-11 place-items-center" aria-label="Close viewer" onClick={() => viewer.current?.close()}>
              <FiX size={24} />
            </button>
          </div>
          <div
            ref={slides}
            className="relative flex flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
            onScroll={(event) => {
              if (viewer.current?.open) track(event.currentTarget);
            }}
          >
            {photos.map((photo) => (
              <div key={photo.source} className="relative w-full shrink-0 snap-center snap-always">
                <Image src={photo.source} alt={photo.alt} fill sizes="100vw" className="object-contain" />
              </div>
            ))}
          </div>
          <p className="px-5 text-center text-sm text-white/80" aria-live="polite">{photos[active].caption}</p>
          {indicators(true)}
        </div>
      </dialog>
    </section>
  );
}
