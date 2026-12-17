import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  MapPin,
  Sparkles,
  Trophy,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TechIconList } from "@/components/shared/tech-icon";
import { OffTheClock } from "@/components/about/off-the-clock";
import { siteConfig } from "@/config/site";
import { experiences } from "@/data/experiences";
import { education } from "@/data/education";
import { achievements } from "@/data/achievements";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Md Anas Sabah — Software Development Engineer from Patna, India, building scalable full-stack applications, AI products, secure backends and real-time communication platforms.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader
        title="Engineer, builder, perpetual learner."
        description="A quick look at who I am, how I work and what I care about when building software."
      />

      <section className="grid gap-5 sm:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4 text-[14px] leading-[1.85] text-foreground/85">
          <p>
            I&apos;m <strong className="font-semibold text-foreground">Md Anas Sabah</strong>, a
            Software Development Engineer from Patna, Bihar, India. I build scalable full-stack
            applications, AI-powered products, secure backend systems and real-time
            communication platforms.
          </p>
          <p>
            What I enjoy most is taking a complex feature from the first architecture sketch all
            the way to production — then making it faster, safer and easier to use. That has
            meant leading the delivery of a CRM product, reworking a production analytics query
            so it runs roughly 87% faster, and building the OAuth-based onboarding that connects
            custom tool servers to AI agents.
          </p>
          <p>
            I care about products that solve meaningful problems, and I like working close to
            the details: data models, permissions, performance and the small interaction
            decisions that make software feel dependable.
          </p>
        </div>

        <aside className="surface-card h-fit p-4">
          <div className="flex items-center gap-3">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted">
              <Image
                src={siteConfig.avatar.photo}
                alt="Md Anas Sabah"
                fill
                quality={95}
                sizes="112px"
                className="object-cover object-[50%_18%]"
              />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold tracking-tight text-foreground">
                {siteConfig.name}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{siteConfig.role}</p>
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-border pt-3.5 text-[12.5px]">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-accent" />
              <dt className="sr-only">Location</dt>
              <dd className="text-muted-foreground">
                {siteConfig.location.label}{" "}
                <span className="text-border-strong" aria-hidden>·</span>{" "}
                <span className="font-mono text-[11px]">{siteConfig.location.timezone}</span>
              </dd>
            </div>
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-accent" />
              <dt className="sr-only">Availability</dt>
              <dd className="text-muted-foreground">
                <Badge variant="success" className="mr-1.5 align-middle">
                  {siteConfig.availability.status}
                </Badge>
                {siteConfig.availability.detail}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex gap-2">
            <Button asChild size="sm" className="flex-1">
              <Link href="/resume">View resume</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href="/#contact">Get in touch</Link>
            </Button>
          </div>
        </aside>
      </section>

      {/* Journey */}
      <section className="mt-12">
        <SectionHeading
          index="01"
          eyebrow="journey"
          title="Experience at a glance"
          description="Three teams, one through-line: shipping dependable products quickly."
          action={
            <Button asChild variant="ghost" size="xs">
              <Link href="/work">
                Details <ArrowRight />
              </Link>
            </Button>
          }
        />
        <ol className="relative space-y-4 border-l border-border pl-5">
          {experiences.map((exp) => (
            <li key={exp.slug} className="relative">
              <span
                className={`absolute -left-[25px] top-1.5 size-2 rounded-full border-2 border-background ${
                  exp.current ? "bg-accent" : "bg-border-strong"
                }`}
                aria-hidden
              />
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <h3 className="text-[13.5px] font-semibold tracking-tight text-foreground">
                  {exp.role}{" "}
                  <span className="font-normal text-muted-foreground">· {exp.company}</span>
                </h3>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {exp.display}
                </span>
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {exp.summary}
              </p>
              <div className="mt-2">
                <TechIconList slugs={exp.tech} size="sm" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Education + achievements */}
      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div>
          <SectionHeading index="02" eyebrow="education" title="Where I studied" />
          <div className="surface-card p-4">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface-muted text-accent">
                <GraduationCap className="size-4" />
              </span>
              <div>
                <h3 className="text-[13.5px] font-semibold tracking-tight text-foreground">
                  {education.institution}
                </h3>
                <p className="mt-0.5 text-[12.5px] text-foreground/80">
                  {education.degree} in {education.field}
                </p>
                <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">
                  {education.display} · {education.location}
                </p>
              </div>
            </div>
            <ul className="mt-3.5 space-y-2 border-t border-border pt-3.5">
              {education.highlights.map((item) => (
                <li
                  key={item}
                  className="relative pl-3.5 text-[12.5px] leading-relaxed text-muted-foreground"
                >
                  <Trophy
                    className="absolute left-0 top-[0.3em] size-3 text-accent"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <SectionHeading index="03" eyebrow="highlights" title="What I'm proud of" />
          <ul className="space-y-2.5">
            {achievements.map((achievement) => (
              <li key={achievement.title} className="surface-card p-3.5">
                <h3 className="text-[13px] font-semibold leading-snug tracking-tight text-foreground">
                  {achievement.title}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {achievement.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Off the clock */}
      <section className="mt-12">
        <SectionHeading
          index="04"
          eyebrow="beyond the editor"
          title="Off the clock"
          description="The things that recharge me when I'm away from the keyboard."
        />
        <OffTheClock />
      </section>
    </div>
  );
}
