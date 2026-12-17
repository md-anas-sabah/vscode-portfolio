import "server-only";

import nodemailer from "nodemailer";
import { escapeHtml, formatDate } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export class MailNotConfiguredError extends Error {
  constructor() {
    super("Email delivery is not configured yet.");
    this.name = "MailNotConfiguredError";
  }
}

export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

export interface ContactMailInput {
  name: string;
  email: string;
  message: string;
}

/**
 * Sends a contact-form notification through Anas's own SMTP credentials.
 * Credentials are read only on the server and never logged.
 */
export async function sendContactEmail({ name, email, message }: ContactMailInput) {
  if (!isMailConfigured()) throw new MailNotConfiguredError();

  const host = process.env.SMTP_HOST as string;
  const port = Number(process.env.SMTP_PORT || "587");
  const secure =
    process.env.SMTP_SECURE === "true" || (process.env.SMTP_SECURE !== "false" && port === 465);
  const user = process.env.SMTP_USER as string;
  const password = process.env.SMTP_PASSWORD as string;
  const from = process.env.SMTP_FROM || user;
  const to = process.env.CONTACT_EMAIL || siteConfig.email;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass: password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  const text = [
    `New portfolio message`,
    ``,
    `From: ${name} <${email}>`,
    `Received: ${formatDate(new Date(), { dateStyle: "medium", timeStyle: "short" })}`,
    ``,
    message,
  ].join("\n");

  const html = `
    <div style="font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;max-width:600px;color:#15181a">
      <h2 style="margin:0 0 16px;font-size:18px">New message from your portfolio</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px">
        <tr><td style="padding:6px 0;color:#5c6468;width:90px">Name</td><td style="padding:6px 0;font-weight:600">${safeName}</td></tr>
        <tr><td style="padding:6px 0;color:#5c6468">Email</td><td style="padding:6px 0"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
        <tr><td style="padding:6px 0;color:#5c6468">Received</td><td style="padding:6px 0">${escapeHtml(formatDate(new Date(), { dateStyle: "medium", timeStyle: "short" }))}</td></tr>
      </table>
      <div style="border-left:2px solid #0b7285;background:#f6f6f3;padding:14px 16px;border-radius:0 8px 8px 0;font-size:14px;line-height:1.7">${safeMessage}</div>
      <p style="margin:18px 0 0;font-size:12px;color:#5c6468">Reply directly to this email to answer ${safeName}.</p>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"Portfolio Contact" <${from}>`,
    to,
    replyTo: `"${name.replace(/["\r\n]/g, "")}" <${email}>`,
    subject: `Portfolio message from ${name.replace(/[\r\n]/g, " ")}`,
    text,
    html,
  });

  return { messageId: info.messageId };
}
