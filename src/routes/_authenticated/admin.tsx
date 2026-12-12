import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ExternalLink, ImagePlus, LogOut, Trash2, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { deleteEnquiry, deleteMedia, getAdminData, saveMedia, updateEnquiryStatus, updateSiteContent } from "@/lib/admin.functions";
import { GALLERY_CATEGORIES, SITE } from "@/lib/site";
import emblem from "@/assets/the-event-mafia-emblem.png.asset.json";
import { cn } from "@/lib/utils";

const adminQuery = queryOptions({ queryKey: ["admin"], queryFn: () => getAdminData() });
const input = "min-h-12 w-full rounded-sm border border-input bg-background px-4 py-3 text-sm outline-none focus:border-gold";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Owner Area — The Event Mafia" }, { name: "robots", content: "noindex, nofollow" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminQuery),
  component: AdminPage,
});

function AdminPage() {
  const { data } = useSuspenseQuery(adminQuery);
  const [tab, setTab] = useState<"enquiries" | "media" | "content">("enquiries");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const setStatus = useServerFn(updateEnquiryStatus);
  const removeEnquiry = useServerFn(deleteEnquiry);
  const addMedia = useServerFn(saveMedia);
  const removeMedia = useServerFn(deleteMedia);
  const saveContent = useServerFn(updateSiteContent);

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
    await queryClient.refetchQueries({ queryKey: ["admin"] });
  }

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await refresh(); setNotice(success); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The action could not be completed."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  async function uploadPhoto(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const file = form.get("photo");
    if (!(file instanceof File) || file.size === 0) { setError("Choose a photograph to upload."); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Use a JPG, PNG or WebP photograph."); return; }
    if (file.size > 10 * 1024 * 1024) { setError("Photographs must be 10 MB or smaller."); return; }
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `photos/${crypto.randomUUID()}.${extension}`;
    await run(async () => {
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error("The photograph could not be uploaded.");
      try {
        await addMedia({ data: { title: String(form.get("title") ?? ""), category: String(form.get("category") ?? "Weddings") as typeof GALLERY_CATEGORIES[number], media_type: "image", url: "", storage_path: path } });
      } catch (cause) {
        await supabase.storage.from("media").remove([path]);
        throw cause;
      }
      formElement.reset();
    }, "Photograph added.");
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Link to="/" className="flex items-center gap-3"><img src={emblem.url} alt="The Event Mafia gold emblem" className="h-14 w-10 object-contain" /><span className="font-display text-lg gold-shimmer">OWNER AREA</span></Link>
          <div className="flex items-center gap-2">
            <Link to="/" className="inline-flex min-h-11 items-center gap-2 px-3 text-sm text-muted-foreground hover:text-gold"><ExternalLink className="size-4" /> View website</Link>
            <button onClick={signOut} className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border px-4 text-sm hover:border-gold"><LogOut className="size-4" /> Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <h1 className="text-3xl md:text-4xl">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">Manage customer enquiries, genuine event media and the two main introductions.</p>
        <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Owner tools">
          {(["enquiries", "media", "content"] as const).map((item) => <button key={item} role="tab" aria-selected={tab === item} onClick={() => { setTab(item); setError(""); setNotice(""); }} className={cn("min-h-11 rounded-full border px-5 text-xs uppercase tracking-[0.15em]", tab === item ? "border-gold bg-gold text-primary-foreground" : "border-border hover:border-gold")}>{item === "enquiries" ? `Enquiries (${data.enquiries.length})` : item === "media" ? `Photos & Videos (${data.media.length})` : "Website Text"}</button>)}
        </div>
        {error && <p role="alert" className="mt-5 rounded-sm border border-destructive p-4 text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="mt-5 rounded-sm border border-gold/40 p-4 text-sm text-gold-soft">{notice}</p>}
        {busy && <p className="mt-5 text-sm text-muted-foreground">Saving changes…</p>}

        {tab === "enquiries" && <section className="mt-7 space-y-4" aria-label="Customer enquiries">
          {data.enquiries.length === 0 ? <p className="rounded-sm border border-border bg-card p-8 text-center text-muted-foreground">No enquiries yet. New submissions will appear here.</p> : data.enquiries.map((item) => <article key={item.id} className="rounded-sm border border-border bg-card p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><p className="text-xs tracking-[0.15em] text-gold">{item.reference}</p><h2 className="mt-1 text-2xl">{item.name}</h2><p className="mt-1 text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString("en-IN")}</p></div>
              <select aria-label={`Status for ${item.reference}`} value={item.status} disabled={busy} onChange={(e) => run(() => setStatus({ data: { id: item.id, status: e.target.value as "new" | "contacted" | "closed" } }), "Enquiry updated.")} className="min-h-11 rounded-sm border border-input bg-background px-3 text-sm"><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select>
            </div>
            <div className="mt-5 grid gap-3 text-sm md:grid-cols-2">
              <p><span className="text-muted-foreground">Mobile: </span><a className="text-gold" href={`tel:${item.mobile}`}>{item.mobile}</a></p>
              <p><span className="text-muted-foreground">Email: </span>{item.email ? <a className="break-all text-gold" href={`mailto:${item.email}`}>{item.email}</a> : "Not provided"}</p>
              <p><span className="text-muted-foreground">Event: </span>{item.event_type}{item.event_date ? ` · ${item.event_date}` : ""}</p>
              <p><span className="text-muted-foreground">Location: </span>{item.event_location || "Not provided"}</p>
              <p><span className="text-muted-foreground">Guests: </span>{item.guests || "Not provided"}</p>
              <p><span className="text-muted-foreground">Services: </span>{item.services.join(", ") || "Not selected"}</p>
            </div>
            {item.message && <p className="mt-4 whitespace-pre-wrap border-t border-border pt-4 text-sm text-muted-foreground">{item.message}</p>}
            <button disabled={busy} onClick={() => { if (window.confirm(`Delete enquiry ${item.reference}? This cannot be undone.`)) void run(() => removeEnquiry({ data: { id: item.id } }), "Enquiry deleted."); }} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm text-destructive"><Trash2 className="size-4" /> Delete enquiry</button>
          </article>)}
        </section>}

        {tab === "media" && <section className="mt-7 grid gap-7 lg:grid-cols-[340px_1fr]">
          <div className="space-y-7 lg:self-start">
            <form onSubmit={uploadPhoto} className="space-y-4 rounded-sm border border-border bg-card p-5">
              <h2 className="flex items-center gap-2 text-2xl"><ImagePlus className="size-5 text-gold" /> Add a photograph</h2>
              <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required className="w-full text-sm file:mr-3 file:min-h-11 file:rounded-sm file:border-0 file:bg-gold file:px-4 file:text-primary-foreground" />
              <input name="title" maxLength={120} placeholder="Short visible description" className={input} />
              <select name="category" className={input} defaultValue="Weddings">{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 10 MB. Use a genuine event photograph and its accurate category.</p>
              <button disabled={busy} className="min-h-12 w-full rounded-sm bg-gold text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground disabled:opacity-60">Upload photograph</button>
            </form>
            <form onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); void run(async () => { await addMedia({ data: { title: String(f.get("title") ?? ""), category: String(f.get("category") ?? "Entertainment") as typeof GALLERY_CATEGORIES[number], media_type: "video", url: String(f.get("url") ?? ""), storage_path: "" } }); form.reset(); }, "Video added."); }} className="space-y-4 rounded-sm border border-border bg-card p-5">
              <h2 className="flex items-center gap-2 text-2xl"><Video className="size-5 text-gold" /> Add a YouTube video</h2>
              <input name="url" type="url" required placeholder="https://www.youtube.com/watch?v=…" className={input} />
              <input name="title" maxLength={120} placeholder="Short video description" className={input} />
              <select name="category" className={input} defaultValue="Entertainment">{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              <button disabled={busy} className="min-h-12 w-full rounded-sm bg-gold text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground disabled:opacity-60">Add video</button>
            </form>
          </div>
          <div className="grid grid-cols-2 gap-3 self-start md:grid-cols-3">
            {data.media.length === 0 && <p className="col-span-full rounded-sm border border-border bg-card p-8 text-center text-muted-foreground">No media items yet.</p>}
            {data.media.map((item) => <article key={item.id} className="overflow-hidden rounded-sm border border-border bg-card">
              {item.media_type === "image" ? <img src={item.url} alt={item.title || `${item.category} event`} loading="lazy" className="aspect-square w-full object-cover" /> : <div className="grid aspect-square place-items-center bg-plum-deep"><Video className="size-9 text-gold" /></div>}
              <div className="p-3"><p className="truncate text-sm">{item.title || "Event media"}</p><p className="mt-1 text-xs text-muted-foreground">{item.category}</p><button disabled={busy} onClick={() => { if (window.confirm("Delete this media item?")) void run(() => removeMedia({ data: { id: item.id } }), "Media deleted."); }} className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-destructive"><Trash2 className="size-3" /> Delete</button></div>
            </article>)}
          </div>
        </section>}

        {tab === "content" && <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void run(() => saveContent({ data: { home_intro: String(f.get("home_intro") ?? ""), about_text: String(f.get("about_text") ?? "") } }), "Website text saved."); }} className="mt-7 max-w-3xl space-y-5 rounded-sm border border-border bg-card p-6">
          <label className="block text-sm">Homepage introduction<textarea name="home_intro" required minLength={20} maxLength={2000} rows={5} defaultValue={data.settings["home_intro"] ?? ""} className={cn(input, "mt-2")} /></label>
          <label className="block text-sm">About page introduction<textarea name="about_text" required minLength={20} maxLength={3000} rows={7} defaultValue={data.settings["about_text"] ?? ""} className={cn(input, "mt-2")} /></label>
          <button disabled={busy} className="min-h-12 rounded-sm bg-gold px-7 text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground disabled:opacity-60">Save website text</button>
        </form>}
      </main>
      <footer className="mx-auto max-w-7xl px-5 pt-8 text-center text-xs text-muted-foreground">{SITE.name} · Owner access only</footer>
    </div>
  );
}
