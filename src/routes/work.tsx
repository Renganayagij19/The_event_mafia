import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { X, Play, ChevronLeft, ChevronRight } from "lucide-react";
import { mediaQuery } from "./index";
import { GALLERY_CATEGORIES, REAL_MEDIA, youtubeEmbed, type MediaItem } from "@/lib/site";
import { PageHero, CtaBand } from "@/components/SiteChrome";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/work")({
  head: () => seo({
    title: "Our Work — Real Event Photos & Videos | The Event Mafia",
    description: "Browse genuine photographs and videos of weddings, celebrations and event décor by The Event Mafia across South India.",
    path: "/work",
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(mediaQuery),
  component: Work,
});

function Work() {
  const { data } = useSuspenseQuery(mediaQuery);
  const items: MediaItem[] = data.length ? data : REAL_MEDIA;
  const availableCategories = GALLERY_CATEGORIES.filter((category) => items.some((item) => item.category === category));
  const [filter, setFilter] = useState<string>("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const shown = filter === "All" ? items : items.filter((m) => m.category === filter);
  const open = openIndex === null ? null : shown[openIndex] ?? null;

  function move(direction: number) {
    setOpenIndex((current) => current === null || shown.length === 0 ? null : (current + direction + shown.length) % shown.length);
  }

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKey); };
  }, [openIndex, shown.length]);

  return (
    <>
      <PageHero eyebrow="Our Work" title="Real moments we've brought to life" intro="A selection of authentic Event Mafia décor and celebration setups from our completed events." />
      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-2" aria-label="Filter gallery by category">
          {["All", ...availableCategories].map((c) => <button key={c} onClick={() => { setFilter(c); setOpenIndex(null); }} aria-pressed={filter === c} className={cn("min-h-11 shrink-0 rounded-full border px-5 text-xs uppercase tracking-[0.2em] transition-colors", filter === c ? "border-gold bg-gold text-primary-foreground" : "border-border hover:border-gold")}>{c}</button>)}
        </div>
        <div className="columns-2 gap-3 md:columns-3 md:gap-4 [&>*]:mb-3 md:[&>*]:mb-4">
          {shown.map((m, index) => <button key={m.id} onClick={() => setOpenIndex(index)} aria-label={`Open ${m.title || `${m.category} event`}`} className="group relative block w-full break-inside-avoid overflow-hidden rounded-sm text-left focus:outline-none focus:ring-2 focus:ring-gold">
            {m.media_type === "video" ? <div className="relative grid aspect-video place-items-center bg-plum-deep">
              {!youtubeEmbed(m.url) && <video src={m.url} preload="metadata" muted playsInline className="absolute inset-0 size-full object-cover" />}
              <span className="relative grid size-14 place-items-center rounded-full bg-gold text-primary-foreground"><Play className="size-6" /></span>
            </div> : <img src={m.url} alt={m.title || `${m.category} event by The Event Mafia`} loading="lazy" decoding="async" width={m.width} height={m.height} className="w-full transition-transform duration-700 group-hover:scale-105" />}
            {m.title && <span className="absolute inset-x-0 bottom-0 bg-veil p-3 text-sm opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">{m.title}</span>}
          </button>)}
        </div>
      </section>

      {open && <div className="fixed inset-0 z-[60] grid place-items-center bg-background/95 p-4" onClick={() => setOpenIndex(null)} role="dialog" aria-modal="true" aria-label={open.title || "Event media viewer"}>
        <button ref={closeRef} onClick={() => setOpenIndex(null)} className="absolute right-3 top-3 z-10 grid size-12 place-items-center rounded-full border border-border bg-background" aria-label="Close media viewer"><X /></button>
        {shown.length > 1 && <>
          <button onClick={(e) => { e.stopPropagation(); move(-1); }} className="absolute left-2 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-border bg-background md:left-5" aria-label="Previous photograph"><ChevronLeft /></button>
          <button onClick={(e) => { e.stopPropagation(); move(1); }} className="absolute right-2 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-border bg-background md:right-5" aria-label="Next photograph"><ChevronRight /></button>
        </>}
        <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
          {open.media_type === "video" ? youtubeEmbed(open.url) ? <iframe src={youtubeEmbed(open.url)!} title={open.title || "Event video"} className="aspect-video w-full" allow="autoplay; encrypted-media" allowFullScreen /> : <video src={open.url} controls autoPlay playsInline className="max-h-[85vh] w-full" /> : <img src={open.url} alt={open.title || open.category} className="max-h-[80vh] w-full object-contain" />}
          {open.title && <p className="mt-3 px-12 text-center text-sm text-muted-foreground">{open.title} · {openIndex! + 1} of {shown.length}</p>}
        </div>
      </div>}
      <CtaBand />
    </>
  );
}
