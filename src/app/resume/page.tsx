import type { Metadata } from "next";
import { Download, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { CopyButton } from "@/components/shared/copy-button";
import { PrintButton } from "@/components/shared/print-button";
import { ResumeViewer } from "@/components/resume/resume-viewer";
import { Button } from "@/components/ui/button";
import { TechIconList } from "@/components/shared/tech-icon";
import { siteConfig } from "@/config/site";
import { experiences } from "@/data/experiences";
import { education } from "@/data/education";
import { achievements } from "@/data/achievements";
import { techCategories } from "@/data/technologies";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Md Anas Sabah — Software Development Engineer with experience in full-stack development, AI-powered products, secure backends and real-time communication platforms.",
  alternates: { canonical: "/resume" },
};

const allSkills = techCategories.flatMap((category) => category.items);

const educationSummary = [
  {
    degree: education.degree,
    field: education.field,
    institution: education.institution,
    display: education.display,
    location: education.location,
  },
];

export default function ResumePage() {
  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader
        title="Resume"
        description="The full PDF, plus a scannable summary of the same information below."
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <a href={siteConfig.resume.url} download={siteConfig.resume.fileName}>
              <Download />
              Download PDF
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={siteConfig.resume.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Open in new tab
            </a>
          </Button>
          <PrintButton />
        </div>
      </PageHeader>

      <ResumeViewer
        url={siteConfig.resume.url}
        fileName={siteConfig.resume.fileName}
        updated={siteConfig.resume.updated}
      />

      {/* Scannable summary */}
      <div className="mt-12 space-y-10">
        <section>
          <SectionHeading index="01" eyebrow="summary" title="Experience" />
          <ol className="space-y-3">
            {experiences.map((exp) => (
              <li key={exp.slug} className="surface-card p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className="text-[13.5px] font-semibold tracking-tight text-foreground">
                    {exp.role}{" "}
                    <span className="font-normal text-muted-foreground">· {exp.company}</span>
                  </h3>
                  <span className="font-mono text-[10.5px] text-muted-foreground">
                    {exp.display}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">
                  {exp.location}
                </p>
                <ul className="mt-2.5 space-y-1.5">
                  {exp.responsibilities.map((item) => (
                    <li
                      key={item}
                      className="relative pl-3.5 text-[12.5px] leading-relaxed text-muted-foreground"
                    >
                      <span className="absolute left-0 top-[0.6em] size-1 rounded-full bg-accent" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-3">
                  <TechIconList slugs={exp.tech} size="sm" />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <SectionHeading index="02" eyebrow="education" title="Education" />
          <ul className="space-y-3">
            {educationSummary.map((item) => (
              <li key={item.degree} className="surface-card p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className="text-[13.5px] font-semibold tracking-tight text-foreground">
                    {item.degree} in {item.field}
                  </h3>
                  <span className="font-mono text-[10.5px] text-muted-foreground">
                    {item.display}
                  </span>
                </div>
                <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                  {item.institution} · {item.location}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionHeading index="03" eyebrow="skills" title="Technical skills" />
          <div className="surface-card flex flex-wrap gap-1.5 p-4">
            <TechIconList slugs={allSkills} size="md" />
          </div>
        </section>

        <section>
          <SectionHeading index="04" eyebrow="milestones" title="Achievements" />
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

        <section>
          <SectionHeading index="05" eyebrow="contact" title="Get in touch" />
          <div className="surface-card flex flex-wrap items-center gap-2 p-4">
            <span className="font-mono text-[12.5px] text-foreground">{siteConfig.email}</span>
            <CopyButton value={siteConfig.email} label="Copy email" successMessage="Email copied" />
            <span className="font-mono text-[12.5px] text-foreground sm:ml-4">
              {siteConfig.location.label}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
