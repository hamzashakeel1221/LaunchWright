import { describe, expect, it } from "vitest";
import {
  contactSchema,
  fieldErrors,
  idSchema,
  looksLikePitch,
  projectSchema,
  reviewSchema,
  slugify,
} from "@/lib/validation";

describe("contactSchema", () => {
  const valid = { name: "Jane Doe", email: "jane@example.com", message: "I need a website for my bakery." };

  it("accepts a valid message and turns empty optional fields into null", () => {
    const r = contactSchema.parse({ ...valid, phone: "", businessName: "  " });
    expect(r.phone).toBeNull();
    expect(r.businessName).toBeNull();
    expect(r.name).toBe("Jane Doe");
  });

  it("rejects a bad email with a friendly message", () => {
    const r = contactSchema.safeParse({ ...valid, email: "not-an-email" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).email).toMatch(/valid email/);
  });

  it("rejects messages that are too short or too long", () => {
    expect(contactSchema.safeParse({ ...valid, message: "hi" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "x".repeat(5001) }).success).toBe(false);
  });

  it("trims whitespace", () => {
    expect(contactSchema.parse({ ...valid, name: "  Jane  " }).name).toBe("Jane");
  });
});

describe("reviewSchema", () => {
  it("coerces the rating from a form string", () => {
    const r = reviewSchema.parse({ name: "Sam", rating: "4", comment: "Very happy with the result." });
    expect(r.rating).toBe(4);
  });

  it.each(["0", "6", "3.5", "abc"])("rejects rating %s", (rating) => {
    expect(reviewSchema.safeParse({ name: "Sam", rating, comment: "Very happy with the result." }).success).toBe(false);
  });
});

describe("projectSchema", () => {
  const base = { title: "Bakery site", category: "Food", description: "A site for a local bakery." };

  it("only allows http(s) links", () => {
    expect(projectSchema.safeParse({ ...base, liveUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(projectSchema.parse({ ...base, liveUrl: "https://example.com" }).liveUrl).toBe("https://example.com");
    expect(projectSchema.parse({ ...base, liveUrl: "" }).liveUrl).toBeNull();
  });

  it("defaults sortOrder to 0", () => {
    expect(projectSchema.parse({ ...base, liveUrl: "" }).sortOrder).toBe(0);
  });
});

describe("idSchema", () => {
  it.each([
    ["12", 12],
    [7, 7],
  ])("accepts %s", (input, out) => expect(idSchema.parse(input)).toBe(out));

  it.each(["0", "-1", "1.5", "abc", "", "99999999999"])("rejects %s", (input) => {
    expect(idSchema.safeParse(input).success).toBe(false);
  });
});

describe("looksLikePitch", () => {
  it("flags common SEO cold pitches", () => {
    expect(looksLikePitch("We can help your site rank higher on Google with SEO")).toBe(true);
    expect(looksLikePitch("Please send a quote & price list")).toBe(true);
  });

  it("lets real enquiries through", () => {
    expect(looksLikePitch("Hi, I run a plumbing business in Ohio and need a website with a booking form.")).toBe(false);
  });
});

describe("slugify", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("Joe's Pizza & Grill!")).toBe("joes-pizza-grill");
    expect(slugify("  Café   Délice  ")).toBe("cafe-delice");
  });

  it("falls back to 'project' for empty results", () => {
    expect(slugify("!!!")).toBe("project");
  });

  it("caps the length", () => {
    expect(slugify("a".repeat(300)).length).toBeLessThanOrEqual(150);
  });
});
