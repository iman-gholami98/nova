import { describe, expect, it } from "vitest";
import { referenceLookupSchema } from "../lib/account-schema";
import { consultationSchema } from "../lib/consultation-schema";
import { reviewSchema } from "../lib/review-schema";
import { checkoutUrl } from "../lib/shopify";
import { clampQuantity, toggleComparison } from "../stores/shop";

describe("shopping rules", () => {
  it("allows at most four compared products", () => {
    expect(toggleComparison(["a", "b", "c", "d"], "e")).toEqual(["a", "b", "c", "d"]);
  });

  it("can remove a compared product", () => {
    expect(toggleComparison(["a", "b"], "a")).toEqual(["b"]);
  });

  it("clamps cart quantities between 1 and 99", () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-5)).toBe(1);
    expect(clampQuantity(150)).toBe(99);
    expect(clampQuantity(3.9)).toBe(3);
  });

  it("adds the required online store channel to Shopify returned checkout URLs", () => {
    const result = checkoutUrl("https://example.myshopify.com/checkouts/abc?key=123");
    expect(new URL(result).searchParams.get("channel")).toBe("online_store");
  });

  it("rejects untrusted or non-HTTPS checkout URLs", () => {
    expect(() => checkoutUrl("http://example.myshopify.com/checkouts/abc")).toThrow();
    expect(() => checkoutUrl("https://evil.example.com/checkouts/abc")).toThrow();
  });

  it("validates consultation requests and rejects honeypot submissions", () => {
    const valid = consultationSchema.safeParse({
      name: "Ali Rezaei",
      contact: "09120000000",
      spaceType: "office",
      notes: "Need 8 outdoor PoE cameras and an NVR.",
    });
    expect(valid.success).toBe(true);

    const bot = consultationSchema.safeParse({
      name: "Bot",
      contact: "bot@example.com",
      spaceType: "home",
      notes: "Automated spam submission test.",
      website: "https://spam.example.com",
    });
    expect(bot.success).toBe(false);
  });

  it("validates product reviews and reference lookups", () => {
    expect(
      reviewSchema.safeParse({
        productHandle: "dome-cam-4k",
        author: "Sara",
        rating: 5,
        title: "Great night vision",
        comment: "Very clear image quality and solid build.",
      }).success,
    ).toBe(true);

    expect(
      reviewSchema.safeParse({
        productHandle: "dome-cam-4k",
        author: "Spam",
        rating: 5,
        title: "Spam",
        comment: "Automated spam comment.",
        website: "http://spam.test",
      }).success,
    ).toBe(false);

    expect(
      referenceLookupSchema.safeParse({
        referenceId: "NB-12AB34CD",
        contact: "09120000000",
      }).success,
    ).toBe(true);

    expect(
      referenceLookupSchema.safeParse({
        referenceId: "INVALID",
        contact: "09120000000",
      }).success,
    ).toBe(false);
  });
});
