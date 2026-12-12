import { REAL_IMAGES, REAL_MEDIA, type MediaItem } from "./real-media";

export const SITE = {
  name: "The Event Mafia",
  tagline: "One Name. Every Need. Entire South India. One Team.",
  phoneDisplay: "+91 91767 62501",
  phone: "+919176762501",
  email: "theeventmafia2026@gmail.com",
  instagramHandle: "@the_event_mafia_25",
  instagram: "https://www.instagram.com/the_event_mafia_25/",
  regions: ["Tamil Nadu", "Karnataka", "Kerala", "Andhra Pradesh", "Telangana"],
};

export const links = {
  call: `tel:${SITE.phone}`,
  email: `mailto:${SITE.email}`,
  whatsapp: (text = "Hello The Event Mafia! I would like to enquire about your event management services. Please share more details.") =>
    `https://wa.me/${SITE.phone.replace("+", "")}?text=${encodeURIComponent(text)}`,
};

export const GALLERY_CATEGORIES = ["Weddings", "Birthdays", "Corporate", "School", "College", "Sports", "Entertainment"] as const;

export const EVENT_TYPES = [
  "Wedding", "Birthday / Celebration", "Corporate Event", "School Event", "College Event",
  "Sports Event", "Entertainment", "Cultural Event", "Other",
];

export const SERVICE_OPTIONS = [
  "Event Planning", "Decoration", "Stage", "Catering", "Photography", "Videography",
  "Sound", "Lighting", "Entertainment", "Guest Management", "Sports Event Management",
];

/** Authentic category imagery; categories without a suitable real photo use a text presentation. */
export const categoryImages: Record<string, string> = {
  Weddings: REAL_IMAGES.weddings,
  "Cultural Events": REAL_IMAGES.cultural,
};

export { REAL_MEDIA };
export type { MediaItem };

export function youtubeEmbed(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

/** Temporary public address until the business owner confirms the official custom domain. */
export const SITE_URL = "https://the-event-mafia.lovable.app";
