import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { CompanyMark } from "@/components/work/experience-accordion";
import { TechIconList } from "@/components/shared/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { experiences, getExperienceBySlug } from "@/data/experiences";
import { getPublishedProjectBySlug } from "@/data/projects";

interface WorkDetailProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return experiences.map((exp) => ({ slug: exp.slug }));
}

export async function generateMetadata({ params }: WorkDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const exp = getExperienceBySlug(slug);
  if (!exp) return { title: "Experience not found" };
  return {
    title: `${exp.role} at ${exp.company}`,
    description: exp.summary,
    alternates: { canonical: `/work/${exp.slug}` },
    openGraph: {
      title: `${exp.role} at ${exp.company}`,
      description: exp.summary,
      url: `/work/${exp.slug}`,
      type: "article",
    },
  };
}

export default async function WorkDetailPage({ params }: WorkDetailProps) {
  const { slug } = await params;
  const exp = getExperienceBySlug(slug);
  if (!exp) notFound();

  const index = experiences.findIndex((e) => e.slug === exp.slug);
  const nextRole = experiences[(index + 1) % experiences.length];
  const related = exp.relatedProjects
    .map((projectSlug) => getPublishedProjectBySlug(projectSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="container-page pb-16 pt-8">
      <Link
        href="/work"
        className="mb-6 inline-flex items-center gap-1.5 rounded-md font-mono text-[11.5px] text-muted-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-3.5" />
        All experience
      </Link>

      <header className="surface-card p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <CompanyMark mark={exp.mark} logo={exp.logo} company={exp.company} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="eyebrow">{exp.company}</p>
              {exp.current && (
                <Badge variant="success" className="gap-1">
                  <span className="size-1.5 rounded-full bg-success" aria-hidden />
                  Current
                </Badge>
              )}
              {exp.employmentType && <Badge variant="muted">{exp.employmentType}</Badge>}
            </div>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {exp.role}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-muted-foreground">
              <span>{exp.display}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" />
                {exp.location}
              </span>
            </p>
          </div>
        </div>

        <p className="mt-4 text-[14px] leading-relaxed text-foreground/85">{exp.summary}</p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <TechIconList slugs={exp.tech} size="md" />
          {exp.website && (
            <a
              href={exp.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-strong"
            >
              Company website <ArrowUpRight className="size-3.5" />
            </a>
          )}
        </div>
      </header>

      <div className="mt-8 space-y-8">
        <section>
          <h2 className="text-[15px] font-semibold tracking-tight text-foreground">Overview</h2>
          <div className="mt-2.5 space-y-3 text-[13.5px] leading-[1.8] text-foreground/85">
            {exp.overview.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section>
            <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
              What I worked on
            </h2>
            <ul className="mt-3 space-y-2.5">
              {exp.responsibilities.map((item) => (
                <li
                  key={item}
                  className="relative pl-4 text-[13px] leading-relaxed text-muted-foreground"
                >
                  <span
                    className="absolute left-0 top-[0.6em] size-1.5 rounded-full bg-accent"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
              Selected achievements
            </h2>
            <ul className="mt-3 space-y-2.5">
              {exp.achievements.map((item) => (
                <li
                  key={item}
                  className="relative pl-4 text-[13px] leading-relaxed text-muted-foreground"
                >
                  <ArrowUpRight
                    className="absolute left-0 top-[0.25em] size-3.5 text-accent"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {exp.engineeringDecisions.length > 0 && (
          <section>
            <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
              Engineering decisions
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {exp.engineeringDecisions.map((decision) => (
                <article key={decision.title} className="surface-card p-4">
                  <h3 className="text-[13px] font-semibold tracking-tight text-foreground">
                    {decision.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    {decision.detail}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section>
            <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
              Related case studies
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {related.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="surface-card group flex items-center justify-between gap-3 p-4 transition-colors hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>
                      <span className="block text-[13px] font-semibold text-foreground group-hover:text-accent">
                        {project.title}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-muted-foreground">
                        {project.description}
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <nav
        aria-label="More experience"
        className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
      >
        <Button asChild variant="outline" size="sm">
          <Link href="/work">
            <ArrowLeft /> All roles
          </Link>
        </Button>
        {nextRole && nextRole.slug !== exp.slug && (
          <Button asChild variant="ghost" size="sm">
            <Link href={`/work/${nextRole.slug}`}>
              Next: {nextRole.role} at {nextRole.company}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </nav>
    </div>
  );
}
