import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { submitEnquiry, enquirySchema } from "@/lib/enquiry.functions";
import { EVENT_TYPES, SERVICE_OPTIONS, SITE, links } from "@/lib/site";
import { PageHero } from "@/components/SiteChrome";
import { ContactButtons } from "@/components/ContactButtons";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  head: () => seo({
    title: "Plan Your Event — Contact The Event Mafia",
    description: `Send an enquiry, call or WhatsApp ${SITE.phoneDisplay}. We plan events across Tamil Nadu, Karnataka, Kerala, Andhra Pradesh and Telangana.`,
    path: "/contact",
  }),
  component: Contact,
});

const field = "w-full min-h-12 rounded-sm border border-input bg-card px-4 py-3 text-base outline-none focus:border-gold";
const label = "mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground";

function Contact() {
  const submit = useServerFn(submitEnquiry);
  const startedAt = useRef(Date.now());
  const [services, setServices] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ reference: string; name: string; event: string } | null>(null);
  const [formError, setFormError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const payload = {
      name: String(f.get("name") ?? ""), mobile: String(f.get("mobile") ?? ""), email: String(f.get("email") ?? ""),
      event_type: String(f.get("event_type") ?? ""), event_date: String(f.get("event_date") ?? ""),
      event_location: String(f.get("event_location") ?? ""), guests: String(f.get("guests") ?? ""), services,
      message: String(f.get("message") ?? ""), website: String(f.get("website") ?? ""), started_at: startedAt.current,
    };
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
      setErrors(errs);
      return;
    }
    setErrors({}); setFormError(""); setBusy(true);
    try {
      const res = await submit({ data: parsed.data });
      if (res.ok) {
        setDone({ reference: res.reference, name: parsed.data.name, event: parsed.data.event_type });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else setFormError(res.error);
    } catch {
      setFormError("Something went wrong. Please call or WhatsApp us instead.");
    } finally { setBusy(false); }
  }

  if (done) {
    const wa = links.whatsapp(`Hello The Event Mafia! I just sent an enquiry (Ref: ${done.reference}) for a ${done.event}. — ${done.name}`);
    return <section className="mx-auto max-w-xl px-5 pt-36 pb-24 text-center">
      <CheckCircle2 className="mx-auto size-14 text-gold" />
      <h1 className="mt-6 text-4xl md:text-5xl">Thank you, {done.name.split(" ")[0]}!</h1>
      <p className="mt-4 text-muted-foreground">Your enquiry has been saved. Our team will contact you using the details you provided.</p>
      <div className="mx-auto mt-8 rounded-sm border border-gold/40 bg-card p-6"><p className="eyebrow">Your Enquiry Reference</p><p className="mt-2 font-display text-3xl tracking-wider text-gold">{done.reference}</p></div>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-sm bg-whatsapp px-8 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground"><MessageCircle className="size-4" /> Continue on WhatsApp</a>
    </section>;
  }

  return (
    <>
      <PageHero eyebrow="Plan Your Event" title="Let's create something unforgettable" intro="Share a few details and we'll get back to you. Prefer to talk? Call or WhatsApp us anytime." />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-28 lg:grid-cols-[1fr_340px]">
        <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <F name="name" label="Name *" err={errors["name"]}><input id="name" name="name" autoComplete="name" required maxLength={100} aria-invalid={!!errors["name"]} className={field} /></F>
          <F name="mobile" label="Indian Mobile Number *" err={errors["mobile"]}><input id="mobile" name="mobile" type="tel" inputMode="tel" autoComplete="tel" required maxLength={18} placeholder="+91 91767 62501" aria-invalid={!!errors["mobile"]} className={field} /></F>
          <F name="email" label="Email" err={errors["email"]}><input id="email" name="email" type="email" autoComplete="email" maxLength={255} aria-invalid={!!errors["email"]} className={field} /></F>
          <F name="event_type" label="Event Type *" err={errors["event_type"]}><select id="event_type" name="event_type" defaultValue="" required aria-invalid={!!errors["event_type"]} className={field}><option value="" disabled>Select event type</option>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></F>
          <F name="event_date" label="Event Date"><input id="event_date" name="event_date" type="date" className={field} /></F>
          <F name="event_location" label="Event Location"><input id="event_location" name="event_location" maxLength={150} placeholder="City / venue" className={field} /></F>
          <F name="guests" label="Number of Guests / Participants" err={errors["guests"]}><input id="guests" name="guests" maxLength={7} inputMode="numeric" pattern="[0-9]*" aria-invalid={!!errors["guests"]} className={field} /></F>
          <div className="sm:col-span-2"><span className={label}>Services Required</span><div className="flex flex-wrap gap-2">{SERVICE_OPTIONS.map((s) => {
            const on = services.includes(s);
            return <button type="button" key={s} onClick={() => setServices(on ? services.filter((x) => x !== s) : [...services, s])} className={cn("min-h-11 rounded-full border px-4 text-sm transition-colors", on ? "border-gold bg-gold text-primary-foreground" : "border-border hover:border-gold")} aria-pressed={on}>{s}</button>;
          })}</div></div>
          <div className="sm:col-span-2"><F name="message" label="Message / Requirements"><textarea id="message" name="message" rows={5} maxLength={2000} className={field} /></F></div>
          {formError && <p role="alert" className="text-sm text-destructive sm:col-span-2">{formError}</p>}
          <button disabled={busy} className="min-h-14 rounded-sm bg-gold text-sm font-semibold uppercase tracking-[0.3em] text-primary-foreground hover:bg-gold-soft disabled:opacity-60 sm:col-span-2">{busy ? "Sending…" : "Send Enquiry"}</button>
        </form>
        <aside className="space-y-6 rounded-sm border border-border bg-card p-7 lg:self-start">
          <h2 className="text-2xl">Talk to us directly</h2>
          <div className="space-y-2 text-sm"><a href={links.call} className="block text-lg hover:text-gold">{SITE.phoneDisplay}</a><a href={links.email} className="block break-all hover:text-gold">{SITE.email}</a></div>
          <ContactButtons className="!grid grid-cols-2" />
          <p className="text-xs text-muted-foreground">Serving {SITE.regions.join(", ")}.</p>
        </aside>
      </section>
    </>
  );
}

function F({ name, label: l, err, children }: { name: string; label: string; err?: string | undefined; children: React.ReactNode }) {
  return <label htmlFor={name} className="block"><span className={label}>{l}</span>{children}{err && <span className="mt-1 block text-xs text-destructive">{err}</span>}</label>;
}
