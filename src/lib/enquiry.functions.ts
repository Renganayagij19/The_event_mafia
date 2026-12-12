import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export function normalizeIndianMobile(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  mobile: z.string().trim().max(18)
    .refine((value) => normalizeIndianMobile(value) !== null, "Enter a valid 10-digit Indian mobile number")
    .transform((value) => normalizeIndianMobile(value)!),
  email: z.string().trim().email("Enter a valid email").max(255).or(z.literal("")),
  event_type: z.string().trim().min(1, "Choose an event type").max(60),
  event_date: z.string().trim().max(20).optional().or(z.literal("")),
  event_location: z.string().trim().max(150).optional().or(z.literal("")),
  guests: z.string().trim().max(30).regex(/^\d*$/, "Enter the number of guests using digits only").optional().or(z.literal("")),
  services: z.array(z.string().trim().max(60)).max(20),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")),
  started_at: z.number(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

function makeReference() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TEM-${ymd}-${rand}`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    if (data.website) return { ok: false as const, error: "We couldn't submit this enquiry. Please call or WhatsApp us." };
    if (Date.now() - data.started_at < 3000) {
      return { ok: false as const, error: "Please wait a moment, review your details and submit again." };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const since = new Date(Date.now() - 3600_000).toISOString();
    const { count, error: countError } = await supabaseAdmin
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("mobile", data.mobile)
      .gte("created_at", since);
    if (countError) {
      console.error("Enquiry rate-limit check failed", countError);
      return { ok: false as const, error: "Sorry, we couldn't save your enquiry. Please call or WhatsApp us." };
    }
    if ((count ?? 0) >= 3) {
      return { ok: false as const, error: "We've already received several enquiries from this number. Please WhatsApp us if you need to add details." };
    }

    const duplicateSince = new Date(Date.now() - 600_000).toISOString();
    const { data: recent } = await supabaseAdmin
      .from("enquiries")
      .select("reference, name, event_type, event_date, event_location, guests, services, message")
      .eq("mobile", data.mobile)
      .gte("created_at", duplicateSince)
      .order("created_at", { ascending: false })
      .limit(5);
    const duplicate = recent?.find((row) =>
      row.name === data.name && row.event_type === data.event_type && (row.event_date ?? "") === data.event_date &&
      (row.event_location ?? "") === data.event_location && (row.guests ?? "") === data.guests &&
      (row.message ?? "") === data.message && JSON.stringify(row.services) === JSON.stringify(data.services)
    );
    if (duplicate) return { ok: true as const, reference: duplicate.reference, notification: "duplicate" as const };

    const reference = makeReference();
    const row = {
      reference,
      name: data.name,
      mobile: data.mobile,
      email: data.email || null,
      event_type: data.event_type,
      event_date: data.event_date || null,
      event_location: data.event_location || null,
      guests: data.guests || null,
      services: data.services,
      message: data.message || null,
    };
    const { error } = await supabaseAdmin.from("enquiries").insert(row);
    if (error) {
      console.error("enquiry insert failed", error);
      return { ok: false as const, error: "Sorry, we couldn't save your enquiry. Please call or WhatsApp us." };
    }

    let notification: "sent" | "not_configured" | "failed" = "not_configured";
    const apiKey = process.env["RESEND_API_KEY"];
    if (apiKey) {
      const to = process.env["NOTIFY_EMAIL"] || "theeventmafia2026@gmail.com";
      const from = process.env["NOTIFY_FROM"] || "The Event Mafia <onboarding@resend.dev>";
      const lines = Object.entries(row)
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#555">${esc(k)}</td><td>${esc(Array.isArray(v) ? v.join(", ") : String(v ?? "-"))}</td></tr>`)
        .join("");
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from, to, reply_to: data.email || undefined,
            subject: `New enquiry ${reference} — ${data.event_type} — ${data.name}`,
            html: `<h2>New enquiry ${reference}</h2><table>${lines}</table>`,
          }),
        });
        if (!response.ok) {
          console.error("notification email failed", response.status, await response.text());
          notification = "failed";
        } else notification = "sent";
      } catch (e) {
        console.error("notification email failed", e);
        notification = "failed";
      }
    }
    return { ok: true as const, reference, notification };
  });
