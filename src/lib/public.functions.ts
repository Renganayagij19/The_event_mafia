import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { REAL_MEDIA, type MediaItem } from "@/lib/real-media";

/** Old Lovable-hosted URLs (/__l5e/assets-v1/<id>/<file>) -> the same file served locally from /media. */
const LOCAL_BY_FILE = new Map(REAL_MEDIA.map((m) => [m.url.split("/").pop()!, m.url]));
function localizeLegacyUrl(url: string): string {
  if (!url.includes("/__l5e/")) return url;
  return LOCAL_BY_FILE.get(url.split("/").pop()!) ?? url;
}

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const getPublicContent = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const sb = publicClient();
    const [services, settings] = await Promise.all([
      sb.from("services").select("id, kind, title, description, sort_order").order("sort_order"),
      sb.from("site_settings").select("key, value"),
    ]);
    if (services.error) throw services.error;
    if (settings.error) throw settings.error;
    const s: Record<string, string> = {};
    for (const r of settings.data ?? []) s[r.key] = r.value;
    return { services: services.data ?? [], settings: s };
  } catch (e) {
    console.error(e);
    return { services: [], settings: {} as Record<string, string> };
  }
});

export const getMedia = createServerFn({ method: "GET" }).handler(async (): Promise<MediaItem[]> => {
  try {
    const { data, error } = await publicClient()
      .from("media")
      .select("id, title, category, media_type, url, storage_path")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) throw error;
    const rows = data ?? [];
    if (!rows.some((row) => row.storage_path)) {
      return rows.map((row) => ({ id: row.id, title: row.title, category: row.category, media_type: row.media_type === "video" ? "video" : "image", url: localizeLegacyUrl(row.url) }));
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await Promise.all(rows.map(async (row): Promise<MediaItem | null> => {
      let url = localizeLegacyUrl(row.url);
      if (row.storage_path) {
        const { data: signedUrl, error: signError } = await supabaseAdmin.storage.from("media").createSignedUrl(row.storage_path, 604800);
        if (signError || !signedUrl?.signedUrl) return null;
        url = signedUrl.signedUrl;
      }
      return { id: row.id, title: row.title, category: row.category, media_type: row.media_type === "video" ? "video" : "image", url };
    }));
    return signed.filter((row) => row !== null);
  } catch (e) {
    console.error(e);
    return [];
  }
});
