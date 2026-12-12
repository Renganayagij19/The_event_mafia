import { describe, expect, it } from "vitest";
import { categoryImages } from "@/lib/site";
import { EVENT_ILLUSTRATIONS, HOME_ILLUSTRATIONS } from "@/lib/illustrative-media";

const CATEGORIES = [
  "Weddings", "Birthdays & Celebrations", "Corporate Events", "School Events",
  "College Events", "Sports Events", "Entertainment", "Cultural Events",
];

describe("Event category photography", () => {
  it("provides an image for every event category on both pages", () => {
    for (const category of CATEGORIES) {
      expect(categoryImages[category] ?? HOME_ILLUSTRATIONS[category]?.url, `Home: ${category}`).toMatch(/^\/__l5e\/assets-v1\//);
      expect(categoryImages[category] ?? EVENT_ILLUSTRATIONS[category]?.url, `Events: ${category}`).toMatch(/^\/__l5e\/assets-v1\//);
    }
  });

  it("uses a different new illustrative photograph for each page and category", () => {
    const urls = [...Object.values(HOME_ILLUSTRATIONS), ...Object.values(EVENT_ILLUSTRATIONS)].map((image) => image.url);
    expect(urls).toHaveLength(12);
    expect(new Set(urls).size).toBe(12);
  });
});
