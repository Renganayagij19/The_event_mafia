import photo01 from "@/assets/real/01-img-0356.webp.asset.json";
import photo02 from "@/assets/real/02-img-2687.webp.asset.json";
import photo03 from "@/assets/real/03-img-2692.webp.asset.json";
import photo04 from "@/assets/real/04-img-2693.webp.asset.json";
import photo05 from "@/assets/real/05-img-2700.webp.asset.json";
import photo06 from "@/assets/real/06-img-2730.webp.asset.json";
import photo07 from "@/assets/real/07-img-4307.webp.asset.json";
import photo08 from "@/assets/real/08-img-4308.webp.asset.json";
import photo09 from "@/assets/real/09-img-4309.webp.asset.json";
import photo10 from "@/assets/real/10-photo-2026-11-10-17-41-28-1.webp.asset.json";
import photo11 from "@/assets/real/11-photo-2026-11-10-17-41-28-2.webp.asset.json";
import photo12 from "@/assets/real/12-photo-2026-11-10-17-41-28-3.webp.asset.json";
import photo13 from "@/assets/real/13-photo-2026-11-10-17-41-28-4.webp.asset.json";
import photo14 from "@/assets/real/14-photo-2026-11-10-17-41-28.webp.asset.json";
import photo15 from "@/assets/real/15-photo-2026-11-10-17-42-58-1.webp.asset.json";
import photo16 from "@/assets/real/16-photo-2026-11-10-17-42-58-2.webp.asset.json";
import photo17 from "@/assets/real/17-photo-2026-11-10-17-42-58.webp.asset.json";
import photo18 from "@/assets/real/18-photo-2026-11-10-17-42-59-1.webp.asset.json";
import photo19 from "@/assets/real/19-photo-2026-11-10-17-42-59-2.webp.asset.json";
import photo20 from "@/assets/real/20-photo-2026-11-10-17-42-59.webp.asset.json";
import photo21 from "@/assets/real/21-photo-2026-11-10-17-43-00-1.webp.asset.json";
import photo22 from "@/assets/real/22-photo-2026-11-10-17-43-00.webp.asset.json";
import photo23 from "@/assets/real/23-photo-2026-11-10-17-43-01.webp.asset.json";

export type MediaItem = {
  id: string;
  title: string;
  category: string;
  media_type: "image" | "video";
  url: string;
  width?: number;
  height?: number;
  storage_path?: string | null;
};

export const REAL_IMAGES = {
  hero: photo02.url,
  weddings: photo17.url,
  cultural: photo15.url,
  about: photo16.url,
  outdoor: photo23.url,
  decor: photo13.url,
};

/** Authentic, owner-supplied event photographs. Descriptions only name visible details. */
export const REAL_MEDIA: MediaItem[] = [
  { id: "real-01", title: "White floral wedding stage", category: "Weddings", media_type: "image", url: photo01.url, width: 1800, height: 1350 },
  { id: "real-02", title: "Ornate wedding stage", category: "Weddings", media_type: "image", url: photo02.url, width: 1800, height: 1350 },
  { id: "real-03", title: "Floral entrance décor", category: "Weddings", media_type: "image", url: photo03.url, width: 1350, height: 1800 },
  { id: "real-04", title: "Floral doorway and drapes", category: "Weddings", media_type: "image", url: photo04.url, width: 1350, height: 1800 },
  { id: "real-05", title: "Wedding welcome display", category: "Weddings", media_type: "image", url: photo05.url, width: 1350, height: 1800 },
  { id: "real-06", title: "Floral entrance curtains", category: "Weddings", media_type: "image", url: photo06.url, width: 843, height: 1522 },
  { id: "real-07", title: "Outdoor ceremony canopy", category: "Weddings", media_type: "image", url: photo07.url, width: 1800, height: 1350 },
  { id: "real-08", title: "Outdoor celebration pavilion", category: "Weddings", media_type: "image", url: photo08.url, width: 1800, height: 1350 },
  { id: "real-09", title: "Outdoor guest seating", category: "Weddings", media_type: "image", url: photo09.url, width: 1350, height: 1800 },
  { id: "real-10", title: "Traditional floral ceremony décor", category: "Weddings", media_type: "image", url: photo10.url, width: 1350, height: 1800 },
  { id: "real-11", title: "Decorated ceremonial stand", category: "Weddings", media_type: "image", url: photo11.url, width: 1350, height: 1800 },
  { id: "real-12", title: "Traditional floral arrangements", category: "Weddings", media_type: "image", url: photo12.url, width: 1350, height: 1800 },
  { id: "real-13", title: "Colourful ceremonial décor", category: "Weddings", media_type: "image", url: photo13.url, width: 1743, height: 1800 },
  { id: "real-14", title: "Floral doorway garland", category: "Weddings", media_type: "image", url: photo14.url, width: 1076, height: 1800 },
  { id: "real-15", title: "Traditional ceremony stage", category: "Weddings", media_type: "image", url: photo15.url, width: 1800, height: 1350 },
  { id: "real-16", title: "Ceremonial entrance décor", category: "Weddings", media_type: "image", url: photo16.url, width: 1800, height: 1350 },
  { id: "real-17", title: "Traditional stage and floral backdrop", category: "Weddings", media_type: "image", url: photo17.url, width: 1800, height: 1350 },
  { id: "real-18", title: "Traditional welcome décor", category: "Weddings", media_type: "image", url: photo18.url, width: 1800, height: 1350 },
  { id: "real-19", title: "Ceremonial umbrella and floral décor", category: "Weddings", media_type: "image", url: photo19.url, width: 1800, height: 1350 },
  { id: "real-20", title: "Wedding welcome signage", category: "Weddings", media_type: "image", url: photo20.url, width: 1350, height: 1800 },
  { id: "real-21", title: "Floral ceremonial backdrop", category: "Weddings", media_type: "image", url: photo21.url, width: 1800, height: 1350 },
  { id: "real-22", title: "Evening canopy celebration setup", category: "Weddings", media_type: "image", url: photo22.url, width: 1800, height: 1350 },
  { id: "real-23", title: "Illuminated evening event canopy", category: "Weddings", media_type: "image", url: photo23.url, width: 1800, height: 1350 },
];
