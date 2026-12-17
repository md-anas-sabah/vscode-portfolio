import { NextResponse } from "next/server";
import { z } from "zod";
import { getClientKey, rateLimit } from "@/lib/rate-limit";
import { sendContactEmail, isMailConfigured, MailNotConfiguredError } from "@/lib/contact-mail";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteConfig } from "@/config/site";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(10).max(2000),
  // Honeypot: must be empty. Filled means a bot.
  website: z.string().optional().default(""),
});

export async function POST(request: Request) {
  const key = getClientKey(request, "contact");
  const limit = rateLimit(key, 3, 10 * 60 * 1000);
  if (!limit.success) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many messages from this address. Please try again in ${Math.ceil(
          limit.retryAfterSeconds / 60,
        )} minute(s).`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please check the form fields and try again.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  const { name, email, message, website } = parsed.data;

  // Silently accept honeypot hits so bots don't learn anything.
  if (website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  // Persist the message when Supabase is configured (best effort).
  const admin = createAdminClient();
  if (admin) {
    try {
      await admin.from("contact_messages").insert({
        name,
        email,
        message,
        is_read: false,
      });
    } catch {
      // Persistence failure must not block email delivery.
    }
  }

  if (!isMailConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: `Email delivery isn't configured yet. Please email me directly at ${siteConfig.email}.`,
      },
      { status: 503 },
    );
  }

  try {
    await sendContactEmail({ name, email, message });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof MailNotConfiguredError) {
      return NextResponse.json(
        {
          ok: false,
          error: `Email delivery isn't configured yet. Please email me directly at ${siteConfig.email}.`,
        },
        { status: 503 },
      );
    }
    console.error("[contact] Failed to send email:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      {
        ok: false,
        error: `Something went wrong while sending your message. Please try again or email ${siteConfig.email}.`,
      },
      { status: 500 },
    );
  }
}
