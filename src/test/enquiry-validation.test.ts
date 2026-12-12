import { describe, expect, it } from "vitest";
import { enquirySchema, normalizeIndianMobile } from "@/lib/enquiry.functions";

const valid = {
  name: "Test Customer",
  mobile: "+91 91767 62501",
  email: "customer@example.com",
  event_type: "Wedding",
  event_date: "2027-01-20",
  event_location: "Chennai",
  guests: "150",
  services: ["Decoration"],
  message: "Please contact me about stage décor.",
  website: "",
  started_at: Date.now() - 5000,
};

describe("Enquiry validation", () => {
  it("accepts and normalizes the official Indian mobile format", () => {
    const result = enquirySchema.parse(valid);
    expect(result.mobile).toBe("+919176762501");
  });

  it("rejects an invalid Indian mobile number", () => {
    expect(enquirySchema.safeParse({ ...valid, mobile: "+91 12345 67890" }).success).toBe(false);
    expect(normalizeIndianMobile("+1 202 555 0100")).toBeNull();
  });

  it("requires an event type and rejects non-numeric guest counts", () => {
    expect(enquirySchema.safeParse({ ...valid, event_type: "" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, guests: "about 100" }).success).toBe(false);
  });
});
