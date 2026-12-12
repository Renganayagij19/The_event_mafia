import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { contentQuery } from "./index";
import { SITE } from "@/lib/site";
import { REAL_IMAGES } from "@/lib/real-media";
import { PageHero, CtaBand } from "@/components/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo({
    title: "About Us — The Event Mafia",
    description: "The Event Mafia is a full-service event management team serving Tamil Nadu, Karnataka, Kerala, Andhra Pradesh and Telangana.",
    path: "/about",
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  component: About,
});

const VALUES = [
  ["Quality", "Carefully chosen decor, equipment and vendors for a finish you can be proud of."],
  ["Service", "Responsive, respectful and always available when you need us."],
  ["Efficiency", "Smart planning and tight on-ground coordination — no last-minute chaos."],
  ["Customer Satisfaction", "Your happiness at the end of the day is how we measure success."],
  ["Family Bonding", "We work like family, and we help families celebrate together."],
];

function About() {
  const { data } = useSuspenseQuery(contentQuery);
  return (
    <>
      <PageHero eyebrow="About Us" title="One name. One team. Every need." />
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 md:grid-cols-2">
        <img src={REAL_IMAGES.about} alt="Traditional ceremonial entrance décor created by The Event Mafia" loading="lazy" decoding="async" width={1800} height={1350} className="aspect-[4/3] w-full rounded-sm object-cover" />
        <div>
          <h2 className="text-3xl md:text-4xl">Who we are</h2>
          <p className="mt-5 text-muted-foreground md:text-lg">{data.settings["about_text"]}</p>
          <p className="mt-5 text-muted-foreground">From planning and design to on-ground coordination, our team brings each detail together so you can be present for the celebration.</p>
          <p className="mt-5 text-muted-foreground">We proudly serve clients across {SITE.regions.join(", ")}.</p>
        </div>
      </section>
      <section className="border-t border-border bg-plum-deep/40">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <p className="eyebrow">What We Stand For</p>
          <h2 className="mt-3 text-3xl md:text-5xl">Our values</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {VALUES.map(([t, d]) => <div key={t} className="rounded-sm border border-border bg-background p-6"><h3 className="text-2xl text-gold">{t}</h3><p className="mt-2 text-sm text-muted-foreground">{d}</p></div>)}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
