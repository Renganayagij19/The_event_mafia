import { describe, expect, it } from "vitest";
import { links, SITE } from "@/lib/site";

describe("Business contact links", () => {
  it("uses the confirmed phone and WhatsApp number", () => {
    expect(links.call).toBe("tel:+919176762501");
    expect(links.whatsapp().startsWith("https://wa.me/919176762501?text=")).toBe(true);
  });

  it("uses the requested professional WhatsApp message", () => {
    const url = new URL(links.whatsapp());
    expect(url.searchParams.get("text")).toBe("Hello The Event Mafia! I would like to enquire about your event management services. Please share more details.");
  });

  it("uses the confirmed email and Instagram profile", () => {
    expect(links.email).toBe("mailto:theeventmafia2026@gmail.com");
    expect(SITE.instagram).toBe("https://www.instagram.com/the_event_mafia_25/");
  });
});
