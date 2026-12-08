/**
 * Zod schemas for every form and request that reaches the database.
 * Kept free of server-only imports so unit tests can load them directly.
 */
import { z } from "zod";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

/** First error message per field, keyed by field name. */
export function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  businessName: optional(120),
  rating: z.coerce.number().int().min(1, "Please choose a rating.").max(5),
  comment: z.string().trim().min(10, "Please write at least 10 characters.").max(2000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(190),
  phone: optional(40),
  businessName: optional(120),
  country: optional(80),
  service: optional(80),
  message: z.string().trim().min(10, "Please tell us a little more (at least 10 characters).").max(5000),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(190),
  password: z.string().max(200),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(160),
  category: z.string().trim().min(2, "Category is required.").max(80),
  description: z.string().trim().min(10, "Description should be at least 10 characters.").max(10000),
  liveUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https?:\/\//i.test(v), "Link must start with http:// or https://")
    .transform((v) => v || null),
  sortOrder: z.coerce.number().int().min(-1000).max(1000).default(0),
});

/** A positive database id coming from a form field or URL segment. */
export const idSchema = z.coerce.number().int().positive().max(2_147_483_647);

export const reviewStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);
export const messageStatusSchema = z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]);

/** Cold sales pitches (SEO, "rank higher", price lists) that reach the form from mass-mailing services. */
const PITCH = [
  /\bseo\b/i,
  /search engine optimi[sz]ation/i,
  /rank(ing)? (higher|on google|among|at the top)/i,
  /top search results/i,
  /(increase|improve|grow) your (online )?(visibility|traffic|ranking)/i,
  /quote (&|and|&amp;) price list/i,
  /(chatgpt|perplexity|gemini).{0,60}(rank|visibility|presence)/i,
  /struggling to appear/i,
  /\bguest post/i,
  /\bbacklinks?\b/i,
  /call with your phone number/i,
  /reply to this email with your phone/i,
  /lack of proper/i,
];

export function looksLikePitch(text: string) {
  return PITCH.some((re) => re.test(text));
}

export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 150) || "project"
  );
}
