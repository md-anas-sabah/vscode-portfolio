import type { Metadata } from "next";
import {
  BarChart3,
  Cookie,
  Mail,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What this portfolio collects, why it collects it, and the controls you have over your data.",
  alternates: { canonical: "/privacy" },
};

const LAST_UPDATED = "December 17, 2026";

function Section({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border pt-7">
      <h2 className="flex items-baseline gap-2.5 text-[15px] font-semibold tracking-tight text-foreground">
        <span aria-hidden="true" className="font-mono text-[10.5px] font-normal text-muted-foreground">
          {index}
        </span>
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

function DataRow({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 border-b border-border py-3 last:border-b-0 last:pb-0 first:pt-0">
      <span className="mt-0.5 text-accent [&_svg]:size-4">{icon}</span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-foreground">{title}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader
        title="Privacy"
        description="A plain-English summary of what this site collects, why, and the controls you have. No ads, no profiling, no selling data."
      />

      <div className="max-w-3xl space-y-8">
        <div className="surface-card p-4 sm:p-5">
          <div className="flex items-center gap-2 text-foreground">
            <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
            <h2 className="text-[13px] font-semibold tracking-tight">The short version</h2>
          </div>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted-foreground">
            <li className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-full bg-accent/70" />
              <span>
                Browsing is largely anonymous. Analytics use one first-party cookie and store no IP
                addresses, device fingerprints or cross-site identifiers.
              </span>
            </li>
            <li className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-full bg-accent/70" />
              <span>
                Personal data only comes from things you choose to submit: the contact form or a
                guestbook note.
              </span>
            </li>
            <li className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-full bg-accent/70" />
              <span>
                You can ask me to access or delete your data at{" "}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent/50"
                >
                  {siteConfig.email}
                </a>
                .
              </span>
            </li>
          </ul>
          <p className="mt-3 font-mono text-[10.5px] text-muted-foreground/80">
            Last updated {LAST_UPDATED}
          </p>
        </div>

        <Section index="01" title="Who runs this site">
          <p>
            This is a personal portfolio for {siteConfig.name}, a{" "}
            {siteConfig.role.toLowerCase()} based in {siteConfig.location.label}. The site is operated
            by me as an individual, not by a company, and it exists to share my work, writing and
            resume.
          </p>
          <p>
            If you have a privacy question, email{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent/50"
            >
              {siteConfig.email}
            </a>
            . I answer these personally.
          </p>
        </Section>

        <Section index="02" title="What I collect and why">
          <div className="space-y-0">
            <DataRow icon={<BarChart3 />} title="Anonymous page views">
              Which pages get visited, when, and the hostname of the referring site. Used only to see
              which work people find useful.
            </DataRow>
            <DataRow icon={<Mail />} title="Contact form">
              Your name, email address and message. Used to read and reply to you. Nothing else.
            </DataRow>
            <DataRow icon={<MessageSquare />} title="Guestbook">
              If you sign in with GitHub or Google, I receive your public profile name, avatar and
              account identifier from that provider. Your note, name and avatar are shown publicly;
              your email address is never displayed.
            </DataRow>
            <DataRow icon={<Cookie />} title="Device preferences">
              Sound, haptics, the desktop pet, and music volume are stored in your browser&apos;s local
              storage so the site remembers your choices. These never leave your device.
            </DataRow>
          </div>
        </Section>

        <Section index="03" title="Cookies and local storage">
          <p>
            This site sets one first-party cookie. It contains a random visitor ID, is not readable by
            JavaScript, and expires after one year.
          </p>
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <div className="grid grid-cols-[1fr_1.6fr_auto] gap-3 border-b border-border bg-surface-muted/60 px-3.5 py-2 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
              <span>Name</span>
              <span>Purpose</span>
              <span>Duration</span>
            </div>
            <div className="grid grid-cols-[1fr_1.6fr_auto] gap-3 px-3.5 py-2.5 text-[12px] text-muted-foreground">
              <code className="font-mono text-[11.5px] text-foreground">anas_vid</code>
              <span>Counts unique visits without identifying you.</span>
              <span className="whitespace-nowrap font-mono text-[11px]">1 year</span>
            </div>
          </div>
          <p>
            Signing in to the guestbook or admin area adds the session cookies set by the
            authentication provider described below. If you do not sign in, those cookies are never
            created. Analytics are skipped entirely for{" "}
            <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11.5px] text-foreground/80">
              /admin
            </code>
            ,{" "}
            <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11.5px] text-foreground/80">
              /api
            </code>{" "}
            and{" "}
            <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11.5px] text-foreground/80">
              /auth
            </code>
            , and bot traffic is ignored.
          </p>
        </Section>

        <Section index="04" title="What I deliberately do not collect">
          <p>
            No IP addresses are stored with analytics events. No device fingerprints, advertising IDs
            or cross-site tracking pixels. No third-party analytics, ad networks or session recording.
            No attempt to identify individual readers, and no sale or rental of personal data to
            anyone.
          </p>
          <p>
            To stop abuse, form submissions are rate-limited in memory using the requesting IP
            address. That value is never written to a database and disappears when the server
            restarts.
          </p>
        </Section>

        <Section index="05" title="Service providers">
          <p>These services process data on my behalf so the site can function:</p>
          <ul className="space-y-2">
            <li>
              <span className="font-medium text-foreground">Supabase</span> — database and
              authentication for the guestbook and admin area, including GitHub and Google sign-in.
            </li>
            <li>
              <span className="font-medium text-foreground">Vercel</span> — hosting and standard
              request logs for the deployed site.
            </li>
            <li>
              <span className="font-medium text-foreground">Email provider</span> — delivers contact
              form messages to my inbox.
            </li>
            <li>
              <span className="font-medium text-foreground">GitHub, Google and DEV Community</span> —
              only when you choose to sign in or follow a link to one of those platforms. Their own
              privacy policies apply there.
            </li>
          </ul>
          <p>
            Outbound links to npm, GitHub, project demos and articles take you to sites I do not
            control. This policy stops at the edge of this domain.
          </p>
        </Section>

        <Section index="06" title="How long data is kept">
          <p>
            Contact messages are kept until our conversation is finished and then cleared
            periodically. Guestbook notes stay until you delete yours or I remove one for moderation
            reasons. Analytics events are kept so visit totals remain accurate; because they are not
            tied to an identity, deleting an individual record would also distort those totals.
          </p>
          <p>
            Clearing your browser&apos;s cookies and local storage removes the visitor ID and every saved
            preference immediately.
          </p>
        </Section>

        <Section index="07" title="Your choices and rights">
          <p>
            You can ask to see, correct or delete any personal data you have given me, including
            contact messages and guestbook notes. If you are signed in, you can edit or delete your own
            notes directly. For anything else, email{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent/50"
            >
              {siteConfig.email}
            </a>{" "}
            and I will respond within 30 days.
          </p>
          <p>
            You can block or delete cookies in your browser at any time. The site still works; only
            visit counts and saved preferences are affected.
          </p>
        </Section>

        <Section index="08" title="Security and children">
          <p>
            Data is transmitted over HTTPS and stored with access controls at the database level.
            Guestbook sign-in uses OAuth, so I never see or store your GitHub or Google password.
          </p>
          <p>
            This site is not directed at children under 13, and I do not knowingly collect their
            personal data. If you believe a child has submitted information, email me and I will
            remove it.
          </p>
        </Section>

        <Section index="09" title="Changes to this policy">
          <p>
            If the way this site handles data changes, this page will be updated and the date at the
            top will change. It is worth a quick look whenever the site gains a new feature that
            accepts input from visitors.
          </p>
        </Section>

        <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[13px] font-medium text-foreground">Still have a question?</p>
            <p className="mt-0.5 text-[12.5px] text-muted-foreground">
              Ask about anything on this page — I would rather over-explain than guess.
            </p>
          </div>
          <a
            href={`mailto:${siteConfig.email}?subject=Privacy%20question`}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Mail className="size-3.5" aria-hidden="true" />
            Email me
          </a>
        </div>
      </div>
    </div>
  );
}
