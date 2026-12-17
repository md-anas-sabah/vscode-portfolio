import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { ExperienceAccordion } from "@/components/work/experience-accordion";
import { experiences } from "@/data/experiences";
import { achievements } from "@/data/achievements";
import { education } from "@/data/education";

export const metadata: Metadata = {
  title: "Work experience",
  description:
    "Work experience of Md Anas Sabah — Software Development Engineer at Connie AI, MARQAIT and Growhut, building CRM platforms, AI automation, real-time SDKs and secure APIs.",
  alternates: { canonical: "/work" },
};

const principles = [
  {
    title: "Ship end to end",
    detail: "From first architecture sketch to production monitoring and iteration.",
  },
  {
    title: "Make the data model boring",
    detail: "Clear ownership, permissions and audit trails at the database layer first.",
  },
  {
    title: "Measure before optimising",
    detail: "Replace complexity with indexed queries when the numbers call for it.",
  },
];

export default function WorkPage() {
  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader title="Experience" />

      <section aria-label="Roles">
        <ExperienceAccordion experiences={experiences} defaultOpenSlugs={experiences.map((e) => e.slug)} />
      </section>

      <section className="mt-12">
        <SectionHeading
          index="01"
          eyebrow="how I work"
          title="A few principles I keep coming back to"
        />
        <div className="grid gap-3 sm:grid-cols-3">
          {principles.map((principle, index) => (
            <div key={principle.title} className="surface-card p-3.5">
              <span className="font-mono text-[10px] text-accent" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1.5 text-[13px] font-semibold tracking-tight text-foreground">
                {principle.title}
              </h3>
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                {principle.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <SectionHeading index="02" eyebrow="education" title="Academic background" />
        <div className="surface-card p-4">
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
      </section>

      <section className="mt-12">
        <SectionHeading index="03" eyebrow="milestones" title="Achievements" />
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
      </section>
    </div>
  );
}
