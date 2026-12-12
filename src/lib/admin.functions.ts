import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { GALLERY_CATEGORIES } from "@/lib/site";

type Client = SupabaseClient<Database>;

async function assertAdmin(supabase: Client, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Admin access is required.");
}

async function withSignedUrls(rows: Database["public"]["Tables"]["media"]["Row"][], supabase: Client) {
  const signed = await Promise.all(rows.map(async (row) => {
    if (!row.storage_path) return { ...row, media_type: row.media_type === "video" ? "video" as const : "image" as const };
    const { data, error } = await supabase.storage.from("media").createSignedUrl(row.storage_path, 604800);
    if (error || !data?.signedUrl) return null;
    return { ...row, url: data.signedUrl, media_type: row.media_type === "video" ? "video" as const : "image" as const };
  }));
  return signed.filter((row) => row !== null);
}

export const getAdminSetupStatus = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count, error } = await supabaseAdmin.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "admin");
    if (error) throw error;
    return { needsSetup: (count ?? 0) === 0 };
  } catch (error) {
    console.error("Admin setup status failed", error);
    return { needsSetup: false };
  }
});

export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("claim_first_admin");
    if (error) throw new Error("Could not complete owner setup. Please try again.");
    return { isAdmin: data === true };
  });

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const [enquiries, media, settings] = await Promise.all([
      context.supabase.from("enquiries").select("*").order("created_at", { ascending: false }),
      context.supabase.from("media").select("*").order("sort_order").order("created_at", { ascending: false }),
      context.supabase.from("site_settings").select("key, value").in("key", ["home_intro", "about_text"]),
    ]);
    if (enquiries.error) throw new Error("Could not load enquiries.");
    if (media.error) throw new Error("Could not load media.");
    if (settings.error) throw new Error("Could not load website text.");
    const content: Record<string, string> = {};
    for (const row of settings.data ?? []) content[row.key] = row.value;
    return {
      enquiries: enquiries.data ?? [],
      media: await withSignedUrls(media.data ?? [], context.supabase),
      settings: content,
    };
  });

export const updateEnquiryStatus = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid(), status: z.enum(["new", "contacted", "closed"]) }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("enquiries").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("Could not update the enquiry.");
    return { ok: true };
  });

export const deleteEnquiry = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid() }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("enquiries").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the enquiry.");
    return { ok: true };
  });

const mediaSchema = z.object({
  title: z.string().trim().max(120),
  category: z.enum(GALLERY_CATEGORIES),
  media_type: z.enum(["image", "video"]),
  url: z.string().trim().max(2000).default(""),
  storage_path: z.string().trim().max(500).default(""),
}).superRefine((data, ctx) => {
  if (!data.url && !data.storage_path) ctx.addIssue({ code: "custom", message: "A file or video URL is required." });
  if (data.storage_path && (!/^photos\/[a-f0-9-]+\.(jpe?g|png|webp)$/i.test(data.storage_path))) {
    ctx.addIssue({ code: "custom", message: "Invalid storage path." });
  }
  if (data.media_type === "video") {
    try {
      const host = new URL(data.url).hostname;
      if (!["youtube.com", "www.youtube.com", "youtu.be"].includes(host)) throw new Error();
    } catch {
      ctx.addIssue({ code: "custom", path: ["url"], message: "Enter a valid YouTube video link." });
    }
  }
});

export const saveMedia = createServerFn({ method: "POST" })
  .inputValidator(mediaSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("media").insert({
      title: data.title,
      category: data.category,
      media_type: data.media_type,
      url: data.url || data.storage_path,
      storage_path: data.storage_path || null,
    });
    if (error) throw new Error("Could not save the media details.");
    return { ok: true };
  });

export const deleteMedia = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid() }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: row, error: readError } = await context.supabase.from("media").select("storage_path").eq("id", data.id).single();
    if (readError) throw new Error("Media item not found.");
    const { error } = await context.supabase.from("media").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the media item.");
    if (row.storage_path) {
      const { error: storageError } = await context.supabase.storage.from("media").remove([row.storage_path]);
      if (storageError) console.error("Stored media cleanup failed", storageError);
    }
    return { ok: true };
  });

export const updateSiteContent = createServerFn({ method: "POST" })
  .inputValidator(z.object({ home_intro: z.string().trim().min(20).max(2000), about_text: z.string().trim().min(20).max(3000) }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("site_settings").upsert([
      { key: "home_intro", value: data.home_intro },
      { key: "about_text", value: data.about_text },
    ], { onConflict: "key" });
    if (error) throw new Error("Could not save website text.");
    return { ok: true };
  });
