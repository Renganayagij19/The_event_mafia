import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Sparkles, Users, Clock, Heart, MapPin } from "lucide-react";
import { getPublicContent, getMedia } from "@/lib/public.functions";
import { SITE, SITE_URL, categoryImages, REAL_MEDIA } from "@/lib/site";
import { REAL_IMAGES } from "@/lib/real-media";
import { HOME_ILLUSTRATIONS } from "@/lib/illustrative-media";
import { CtaBand } from "@/components/SiteChrome";
import { seo } from "@/lib/seo";

export const contentQuery = queryOptions({ queryKey: ["content"], queryFn: () => getPublicContent() });
export const mediaQuery = queryOptions({ queryKey: ["media"], queryFn: () => getMedia() });

export const Route = createFileRoute("/")({
  head: () =>
    seo({
      title: "The Event Mafia — Event Management Across South India",
      description: "Weddings, birthdays, corporate, school, college, sports and cultural events planned end to end across Tamil Nadu, Karnataka, Kerala, Andhra Pradesh and Telangana.",
      path: "/",
      image: `${SITE_URL}${REAL_IMAGES.hero}`,
    }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(contentQuery), context.queryClient.ensureQueryData(mediaQuery)]),
  component: Home,
});

const WHY = [
  { icon: Sparkles, title: "Quality", text: "Premium decor, stage, sound and lighting — no shortcuts." },
  { icon: Users, title: "One Team", text: "Every need handled by one coordinated team. One call does it all." },
  { icon: Clock, title: "Efficiency", text: "Clear timelines and on-ground execution, on schedule." },
  { icon: Heart, title: "Family Bonding", text: "We treat your celebration like our own family's." },
];

function Home() {
  const { data: content } = useSuspenseQuery(contentQuery);
  const { data: media } = useSuspenseQuery(mediaQuery);
  const categories = content.services.filter((s) => s.kind === "category");
  const services = content.services.filter((s) => s.kind === "service");
  const highlights = (media.length ? media : REAL_MEDIA).filter((m) => m.media_type === "image").slice(0, 6);

  return (
    <>
      <section className="relative flex min-h-[100svh] items-end overflow-hidden">
        <img src={REAL_IMAGES.hero} alt="Ornate wedding stage with floral décor by The Event Mafia" width={1800} height={1350} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-veil" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 md:pb-24">
          <p className="eyebrow fade-up">Event Management · South India</p>
          <h1 className="mt-5 text-5xl leading-[0.95] gold-shimmer sm:text-6xl md:text-8xl fade-up">The Event Mafia</h1>
          <p className="mt-6 max-w-xl text-sm font-semibold uppercase tracking-[0.25em] text-gold-soft fade-up">{SITE.tagline}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row fade-up">
            <Link to="/contact" className="inline-flex min-h-12 items-center justify-center rounded-sm bg-gold px-8 text-xs font-semibold uppercase tracking-[0.25em] text-primary-foreground hover:bg-gold-soft">Plan Your Event</Link>
            <Link to="/work" className="inline-flex min-h-12 items-center justify-center rounded-sm border border-gold/50 px-8 text-xs font-semibold uppercase tracking-[0.25em] hover:bg-gold/10">View Our Work</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20 text-center md:py-28">
        <div className="gold-rule mx-auto" />
        <h2 className="mt-8 text-3xl leading-snug md:text-5xl">One name for every need of your celebration.</h2>
        <p className="mt-6 text-muted-foreground md:text-lg">{content.settings["home_intro"]}</p>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div><p className="eyebrow">What We Do</p><h2 className="mt-3 text-3xl md:text-5xl">Events we create</h2></div>
          <Link to="/events" className="hidden text-xs uppercase tracking-[0.2em] text-gold hover:underline sm:block">All events →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {categories.map((c) => {
            const illustration = HOME_ILLUSTRATIONS[c.title];
            const image = categoryImages[c.title] ?? illustration?.url;
            return <Link key={c.id} to="/events" className="group relative aspect-[3/4] overflow-hidden rounded-sm border border-border bg-card">
              <img src={image} alt={illustration?.alt ?? `${c.title} décor by The Event Mafia`} loading="lazy" decoding="async" width={600} height={800} className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-veil" />
              {illustration && <span className="absolute left-3 top-3 rounded-sm bg-background/80 px-2 py-1 text-[9px] uppercase tracking-[0.12em] text-foreground">Illustrative photograph</span>}
              <h3 className="absolute inset-x-0 bottom-0 bg-veil p-4 text-xl md:text-2xl">{c.title}</h3>
            </Link>;
          })}
        </div>
      </section>

      <section className="border-y border-border bg-plum-deep/40">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <p className="eyebrow">Under One Roof</p>
          <h2 className="mt-3 text-3xl md:text-5xl">Our services</h2>
          <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-3 lg:grid-cols-4">
            {services.map((s) => <li key={s.id} className="bg-background p-5 md:p-7"><p className="font-display text-xl md:text-2xl">{s.title}</p><p className="mt-1 text-xs text-muted-foreground md:text-sm">{s.description}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div><p className="eyebrow">Highlights</p><h2 className="mt-3 text-3xl md:text-5xl">Moments we've made</h2></div>
          <Link to="/work" className="text-xs uppercase tracking-[0.2em] text-gold hover:underline">View our work →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {highlights.map((m, i) => <div key={m.id} className={`overflow-hidden rounded-sm ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
            <img src={m.url} alt={m.title || `${m.category} event by The Event Mafia`} loading="lazy" decoding="async" width={m.width} height={m.height} className="size-full object-cover aspect-[4/3]" />
          </div>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <p className="eyebrow">Why Choose Us</p>
        <h2 className="mt-3 text-3xl md:text-5xl">Built on trust, delivered with care</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map(({ icon: Icon, title, text }) => <div key={title} className="rounded-sm border border-border bg-card p-7"><Icon className="size-6 text-gold" /><h3 className="mt-5 text-2xl">{title}</h3><p className="mt-2 text-sm text-muted-foreground">{text}</p></div>)}
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-border">
        <div className="absolute inset-0 bg-plum-glow" aria-hidden />
        <div className="relative mx-auto max-w-5xl px-5 py-20 text-center">
          <MapPin className="mx-auto size-7 text-gold" />
          <h2 className="mt-4 text-3xl md:text-5xl">Entire South India. <span className="italic text-gold-gradient">One team.</span></h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">{SITE.regions.map((r) => <span key={r} className="rounded-full border border-gold/40 px-5 py-2 text-sm">{r}</span>)}</div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
