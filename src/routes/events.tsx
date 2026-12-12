import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { contentQuery } from "./index";
import { categoryImages } from "@/lib/site";
import { EVENT_ILLUSTRATIONS } from "@/lib/illustrative-media";
import { PageHero, CtaBand } from "@/components/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/events")({
  head: () => seo({
    title: "Events & Services — The Event Mafia",
    description: "Weddings, birthdays, corporate, school, college, sports, entertainment and cultural events. Planning, decor, stage, catering, photography, sound, lighting and more.",
    path: "/events",
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  component: Events,
});

function Events() {
  const { data } = useSuspenseQuery(contentQuery);
  const categories = data.services.filter((s) => s.kind === "category");
  const services = data.services.filter((s) => s.kind === "service");
  return (
    <>
      <PageHero eyebrow="Events & Services" title="Every occasion. Every detail." intro="From the first idea to the final goodbye, we plan, design and run your event — anywhere in South India." />
      <section className="mx-auto max-w-7xl px-5 pb-20">
        <h2 className="sr-only">Event categories</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const illustration = EVENT_ILLUSTRATIONS[c.title];
            const image = categoryImages[c.title] ?? illustration?.url;
            return <article key={c.id} className="overflow-hidden rounded-sm border border-border bg-card">
              <div className="relative">
                <img src={image} alt={illustration?.alt ?? `${c.title} décor by The Event Mafia`} loading="lazy" decoding="async" width={600} height={450} className="aspect-[4/3] w-full object-cover" />
                {illustration && <span className="absolute left-3 top-3 rounded-sm bg-background/80 px-2 py-1 text-[9px] uppercase tracking-[0.12em] text-foreground">Illustrative photograph</span>}
              </div>
              <div className="p-6">
                <h3 className="text-2xl">{c.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{c.description}</p>
                <Link to="/contact" aria-label={`Enquire about ${c.title}`} className="mt-5 inline-flex min-h-11 items-center text-xs uppercase tracking-[0.18em] text-gold hover:underline">Plan this event →</Link>
              </div>
            </article>;
          })}
        </div>
      </section>
      <section className="border-t border-border bg-plum-deep/40">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <p className="eyebrow">Our Services</p>
          <h2 className="mt-3 text-3xl md:text-5xl">Everything, handled by one team</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => <article key={s.id} className="flex gap-5 rounded-sm border border-border bg-background p-6">
              <span className="font-display text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
              <div><h3 className="text-2xl">{s.title}</h3><p className="mt-1 text-sm text-muted-foreground">{s.description}</p><Link to="/contact" aria-label={`Enquire about ${s.title}`} className="mt-3 inline-flex min-h-11 items-center text-xs uppercase tracking-[0.15em] text-gold hover:underline">Ask about this service →</Link></div>
            </article>)}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
