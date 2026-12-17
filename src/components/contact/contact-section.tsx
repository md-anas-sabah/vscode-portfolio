"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SectionHeading } from "@/components/shared/section-heading";
import { CopyButton } from "@/components/shared/copy-button";
import { siteConfig } from "@/config/site";
import { usePreferences } from "@/components/layout/preferences-provider";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter at least 2 characters.")
    .max(80, "Name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address.")
    .max(160, "Email is too long."),
  message: z
    .string()
    .trim()
    .min(10, "Message should be at least 10 characters.")
    .max(2000, "Message should be under 2000 characters."),
  /** Honeypot — bots fill it, humans never see it. */
  website: z.string().max(0).optional(),
});

type ContactValues = z.infer<typeof contactSchema>;

type Status = "idle" | "sending" | "sent" | "error";

export function ContactSection() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { playSound } = usePreferences();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  const onSubmit = async (values: ContactValues) => {
    setStatus("sending");
    setErrorMessage(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setStatus("error");
        setErrorMessage(
          payload.error ??
            "Something went wrong while sending your message. Please try email instead.",
        );
        return;
      }

      setStatus("sent");
      playSound("success");
      reset();
      toast.success("Message sent — I'll get back to you soon.");
    } catch {
      setStatus("error");
      setErrorMessage(
        "Could not reach the server. Check your connection or email me directly.",
      );
    }
  };

  if (status === "sent") {
    return (
      <section id="contact" aria-labelledby="contact-heading">
        <SectionHeading
          index="08"
          eyebrow="contact"
          title="Let's talk"
          description="Have a role, a project or a question? Send a note and I'll reply by email."
        />
        <div className="surface-card flex flex-col items-center px-6 py-9 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="size-5" />
          </span>
          <h3 className="mt-3 text-[15px] font-semibold text-foreground">Message sent</h3>
          <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            Thanks for reaching out. Your message landed in my inbox and I&apos;ll reply to
            the email address you provided.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setStatus("idle")}
          >
            Send another message
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-20">
      <SectionHeading
        index="08"
        eyebrow="contact"
        title="Let's talk"
        description="Have a role, a project or a question? Send a note and I'll reply by email."
        action={
          <div className="hidden items-center gap-1.5 sm:flex">
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-accent/45 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Mail className="size-3.5" />
              {siteConfig.email}
            </a>
            <CopyButton
              value={siteConfig.email}
              label="Copy email"
              showLabel={false}
              successMessage="Email copied"
              className="size-7.5 p-0"
            />
          </div>
        }
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="surface-card p-4 sm:p-5"
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact-name">Name</Label>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder="Your name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              {...register("name")}
            />
            {errors.name && (
              <p id="contact-name-error" className="mt-1 text-[11.5px] text-danger">
                {errors.name.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="contact-email">Email</Label>
            <Input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "contact-email-error" : undefined}
              {...register("email")}
            />
            {errors.email && (
              <p id="contact-email-error" className="mt-1 text-[11.5px] text-danger">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        <div className="mt-3.5">
          <Label htmlFor="contact-message">Message</Label>
          <Textarea
            id="contact-message"
            rows={4}
            placeholder="Tell me a little about what you have in mind…"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            {...register("message")}
          />
          {errors.message && (
            <p id="contact-message-error" className="mt-1 text-[11.5px] text-danger">
              {errors.message.message}
            </p>
          )}
        </div>

        {/* Honeypot field — hidden from people and assistive tech */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xs text-[11px] leading-relaxed text-muted-foreground">
            Your details are only used to reply. No newsletters, no sharing.
          </p>
          <Button type="submit" size="sm" disabled={status === "sending"} className="h-8 px-4">
            {status === "sending" ? (
              <>
                <Loader2 className="animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <Send />
                Send message
              </>
            )}
          </Button>
        </div>

        {status === "error" && errorMessage && (
          <div
            role="alert"
            className="mt-3.5 flex items-start gap-2 rounded-lg border border-danger/25 bg-danger/10 px-3 py-2.5 text-[12.5px] leading-relaxed text-danger"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </form>

      <div className="mt-2.5 flex items-center gap-2 sm:hidden">
        <a
          href={`mailto:${siteConfig.email}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-accent/45 hover:text-accent"
        >
          <Mail className="size-3.5" />
          {siteConfig.email}
        </a>
        <CopyButton
          value={siteConfig.email}
          label="Copy email"
          showLabel={false}
          successMessage="Email copied"
          className="size-7.5 p-0"
        />
      </div>
    </section>
  );
}
