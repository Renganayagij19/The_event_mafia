import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE, links } from "@/lib/site";
import emblem from "@/assets/the-event-mafia-emblem.png.asset.json";
import { ContactButtons } from "./ContactButtons";

const NAV = [
  { to: "/", label: "Home" }, { to: "/events", label: "Events & Services" }, { to: "/work", label: "Our Work" },
  { to: "/about", label: "About" }, { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
    <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:h-24">
      <nav className="ml-auto hidden items-center gap-6 lg:flex">
        {NAV.map((n) => <Link key={n.to} to={n.to} className="text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-gold" activeProps={{ className: "!text-gold" }} activeOptions={{ exact: true }}>{n.label}</Link>)}
        <Link to="/contact" className="rounded-sm bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground hover:bg-gold-soft">Plan Your Event</Link>
      </nav>
      <button className="grid size-11 place-items-center lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      <Link to="/" className="ml-3 flex shrink-0 items-center gap-3 font-display text-lg text-gold md:text-xl" onClick={() => setOpen(false)}>
        <img src={emblem.url} alt="The Event Mafia gold emblem" width={572} height={872} className="h-16 w-11 object-contain md:h-20 md:w-14" />
        <span className="relative"><span className="gold-shimmer">THE EVENT MAFIA</span><sup className="ml-0.5 align-super font-sans text-[0.45em] font-semibold" style={{ color: "#FFFFFF" }} aria-label="trademark">™</sup></span>
      </Link>
    </div>
    {open && <nav className="border-t border-border bg-background px-5 pb-6 lg:hidden" aria-label="Mobile navigation">
      {NAV.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block border-b border-border py-4 text-sm uppercase tracking-[0.2em]" activeProps={{ className: "text-gold" }} activeOptions={{ exact: true }}>{n.label}</Link>)}
      <Link to="/contact" onClick={() => setOpen(false)} className="mt-5 flex min-h-12 items-center justify-center rounded-sm bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground">Plan Your Event</Link>
    </nav>}
  </header>;
}

export function SiteFooter() {
  return <footer className="border-t border-border bg-plum-deep/40">
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3">
      <div>
        <div className="flex items-center gap-3"><img src={emblem.url} alt="The Event Mafia gold emblem" width={572} height={872} className="h-20 w-14 object-contain" /><p className="font-display text-2xl gold-shimmer">THE EVENT MAFIA</p></div>
        <p className="mt-3 text-sm text-muted-foreground">{SITE.tagline}</p>
        <p className="mt-4 text-xs text-muted-foreground">Serving {SITE.regions.join(", ")}.</p>
      </div>
      <div className="space-y-2 text-sm"><p className="eyebrow mb-3">Reach Us</p><a href={links.call} className="block hover:text-gold">{SITE.phoneDisplay}</a><a href={links.email} className="block break-all hover:text-gold">{SITE.email}</a><a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="block hover:text-gold">{SITE.instagramHandle}</a></div>
      <div><p className="eyebrow mb-3">Quick Contact</p><ContactButtons /></div>
    </div>
    <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} The Event Mafia. All rights reserved.</div>
  </footer>;
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return <section className="relative overflow-hidden pt-36 pb-14 md:pt-48 md:pb-20">
    <div className="absolute inset-0 bg-plum-glow" aria-hidden />
    <div className="relative mx-auto max-w-4xl px-5 text-center"><p className="eyebrow fade-up">{eyebrow}</p><h1 className="mt-4 text-4xl leading-tight md:text-6xl gold-shimmer fade-up">{title}</h1>{intro && <p className="mx-auto mt-5 max-w-2xl text-muted-foreground fade-up">{intro}</p>}</div>
  </section>;
}

export function CtaBand() {
  return <section className="border-y border-border bg-plum-deep/50">
    <div className="mx-auto max-w-5xl px-5 py-16 text-center md:py-24"><p className="eyebrow">Let's Begin</p><h2 className="mt-4 text-3xl md:text-5xl">Tell us about your event.<br /><span className="text-gold-gradient italic">We'll handle the rest.</span></h2><div className="mt-8 flex flex-col items-center gap-6"><Link to="/contact" className="inline-flex min-h-12 items-center rounded-sm bg-gold px-8 text-xs font-semibold uppercase tracking-[0.25em] text-primary-foreground hover:bg-gold-soft">Plan Your Event</Link><ContactButtons className="justify-center" /></div></div>
  </section>;
}
