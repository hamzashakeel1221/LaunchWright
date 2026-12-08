"use server";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { logger } from "@/lib/logger";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { contactSchema, fieldErrors, looksLikePitch, reviewSchema, type FormState } from "@/lib/validation";

export type { FormState } from "@/lib/validation";

async function tooMany(kind: "contact" | "review") {
  const ip = clientIp(await headers());
  const { success } = await rateLimit(kind, ip);
  if (!success) logger.warn({ kind }, "form rate limit hit");
  return !success;
}

export async function submitReview(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("website")) return { ok: true, message: "Thank you! Your review will appear once it's approved." }; // honeypot
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  if (await tooMany("review"))
    return { ok: false, message: "Too many reviews from your connection. Please try again later." };

  try {
    const review = await prisma.review.create({ data: parsed.data });
    logger.info({ reviewId: review.id, rating: review.rating }, "review submitted");
  } catch (err) {
    logger.error({ err }, "review save failed");
    return { ok: false, message: "Something went wrong saving your review. Please try again in a minute." };
  }
  return { ok: true, message: "Thank you! Your review will appear on the site once it's approved." };
}

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("website")) return { ok: true, message: "Thanks! We'll get back to you soon." }; // honeypot
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  if (looksLikePitch(`${parsed.data.message} ${parsed.data.businessName ?? ""}`)) {
    logger.info("contact form sales pitch dropped");
    return { ok: true, message: "Thanks! Your message has been sent. We'll get back to you within 24 hours." }; // dropped silently
  }
  if (await tooMany("contact")) {
    return { ok: false, message: "Too many messages from your connection. Please try again later or use WhatsApp." };
  }

  try {
    const msg = await prisma.contactMessage.create({ data: parsed.data });
    logger.info({ messageId: msg.id, service: msg.service }, "contact message received");
  } catch (err) {
    logger.error({ err }, "contact message save failed");
    return { ok: false, message: "Something went wrong sending your message. Please try again or use WhatsApp." };
  }
  return { ok: true, message: "Thanks! Your message has been sent. We'll get back to you within 24 hours." };
}
