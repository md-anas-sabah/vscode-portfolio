import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FolderGit2,
  Lightbulb,
  Rocket,
} from "lucide-react";
import { TechIconList } from "@/components/shared/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getPublishedProjectBySlug,
  getPublishedProjectSlugs,
  publishedProjects,
} from "@/data/projects";

interface ProjectDetailProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: `${project.title} — Case study`,
    description: project.description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} — Case study`,
      description: project.description,
      url: `/projects/${project.slug}`,
      type: "article",
      images: [{ url: project.cover, alt: project.coverAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Case study`,
      description: project.description,
      images: [project.cover],
    },
  };
}

function SectionTitle({
  index,
  title,
  icon,
}: {
  index: string;
  title: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span className="font-mono text-[10.5px] text-accent">{index}</span>
      <span className="h-px w-4 bg-border-strong" aria-hidden />
      <h2 className="flex items-center gap-1.5 text-[16px] font-semibold tracking-tight text-foreground [&_svg]:size-4 [&_svg]:text-muted-foreground">
        {icon}
        {title}
      </h2>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: ProjectDetailProps) {
  const { slug } = await params;
  const project = getPublishedProjectBySlug(slug);
  if (!project) notFound();

  const otherProjects = publishedProjects.filter((p) => p.slug !== project.slug);

  return (
    <div className="container-page pb-16 pt-8">
      <Link
        href="/projects"
        className="mb-6 inline-flex items-center gap-1.5 rounded-md font-mono text-[11.5px] text-muted-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-3.5" />
        All projects
      </Link>

      <header>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge>{project.status}</Badge>
          <Badge variant="outline">{project.category}</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-[30px]">
          {project.title}
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {project.links.live && (
            <Button asChild size="sm">
              <a href={project.links.live} target="_blank" rel="noopener noreferrer">
                Live site <ArrowUpRight />
              </a>
            </Button>
          )}
          {project.links.github && (
            <Button asChild variant="outline" size="sm">
              <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                <FolderGit2 /> View source
              </a>
            </Button>
          )}
        </div>
      </header>

      <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-xl border border-border bg-surface-muted shadow-[var(--shadow-soft)]">
        <Image
          src={project.cover}
          alt={project.coverAlt}
          fill
          priority
          sizes="(max-width: 800px) 100vw, 760px"
          className="object-cover object-top"
        />
      </div>

      {/* Quick facts */}
      <dl className="mt-5 grid gap-3 sm:grid-cols-[1.2fr_1fr]">
        <div className="surface-card p-4">
          <dt className="eyebrow mb-2.5">Highlights</dt>
          <dd>
            <ul className="space-y-1.5">
              {project.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2 text-[13px] text-foreground/85">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  {highlight}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="surface-card p-4">
          <dt className="eyebrow mb-2.5">Built with</dt>
          <dd>
            <TechIconList slugs={project.tech} size="md" />
          </dd>
        </div>
      </dl>

      <div className="mt-10 space-y-10">
        <section>
          <SectionTitle index="01" title="Overview" />
          <div className="space-y-3 text-[13.5px] leading-[1.85] text-foreground/85">
            {project.overview.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        {(project.problem.length > 0 || project.motivation.length > 0) && (
          <div className="grid gap-5 md:grid-cols-2">
            {project.problem.length > 0 && (
              <section className="surface-card p-4">
                <SectionTitle index="02" title="The problem" />
                <div className="space-y-2.5 text-[13px] leading-relaxed text-muted-foreground">
                  {project.problem.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            )}
            {project.motivation.length > 0 && (
              <section className="surface-card p-4">
                <SectionTitle index="03" title="Motivation" />
                <div className="space-y-2.5 text-[13px] leading-relaxed text-muted-foreground">
                  {project.motivation.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <section>
          <SectionTitle index="04" title="Implementation" />
          <div className="space-y-3 text-[13.5px] leading-[1.85] text-foreground/85">
            {project.implementation.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        {project.features.length > 0 && (
          <section>
            <SectionTitle index="05" title="Key features" />
            <ul className="grid gap-2 sm:grid-cols-2">
              {project.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-[12.5px] leading-relaxed text-foreground/85"
                >
                  <span className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.architecture && (
          <section>
            <SectionTitle index="06" title="Architecture" />
            <div className="surface-card p-4 sm:p-5">
              <p className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                {project.architecture.summary}
              </p>
              <div className="mt-4 space-y-2.5">
                {project.architecture.layers.map((layer, layerIndex) => (
                  <div key={layer.label}>
                    <div className="rounded-xl border border-border bg-surface-muted/50 p-3">
                      <p className="eyebrow mb-2">{layer.label}</p>
                      <ul className="grid gap-2 sm:grid-cols-3">
                        {layer.nodes.map((node) => (
                          <li
                            key={node}
                            className="rounded-lg border border-border bg-surface px-2.5 py-2 text-center text-[12px] font-medium text-foreground shadow-xs"
                          >
                            {node}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {layerIndex < project.architecture!.layers.length - 1 && (
                      <div className="flex justify-center py-1 text-border-strong" aria-hidden>
                        <svg width="14" height="16" viewBox="0 0 14 16" fill="none">
                          <path d="M7 0v11m0 0-3.5-3.5M7 11l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {project.stackTable.length > 0 && (
          <section>
            <SectionTitle index="07" title="Stack" />
            <div className="surface-card overflow-hidden">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60">
                    <th scope="col" className="px-4 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                      Layer
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                      Tools
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {project.stackTable.map((row) => (
                    <tr key={row.layer}>
                      <th scope="row" className="w-36 px-4 py-2.5 font-medium text-foreground">
                        {row.layer}
                      </th>
                      <td className="px-4 py-2.5 text-muted-foreground">{row.tools}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {project.engineeringDecisions.length > 0 && (
          <section>
            <SectionTitle index="08" title="Engineering decisions" />
            <div className="grid gap-3 sm:grid-cols-2">
              {project.engineeringDecisions.map((decision) => (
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

        {project.challenges.length > 0 && (
          <section>
            <SectionTitle index="09" title="Challenges & solutions" />
            <div className="space-y-3">
              {project.challenges.map((challenge) => (
                <article key={challenge.title} className="surface-card p-4">
                  <h3 className="text-[13.5px] font-semibold tracking-tight text-foreground">
                    {challenge.title}
                  </h3>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-border bg-surface-muted/50 p-3">
                      <dt className="eyebrow mb-1">Challenge</dt>
                      <dd className="text-[12.5px] leading-relaxed text-muted-foreground">
                        {challenge.challenge}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-accent/20 bg-accent-soft/60 p-3">
                      <dt className="eyebrow mb-1 text-accent">Solution</dt>
                      <dd className="text-[12.5px] leading-relaxed text-foreground/85">
                        {challenge.solution}
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </section>
        )}

        {project.outcomes.length > 0 && (
          <section>
            <SectionTitle index="10" title="Outcomes" />
            <ul className="space-y-2">
              {project.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex items-start gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground/85"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />
                  {outcome}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          {project.futureImprovements.length > 0 && (
            <section>
              <SectionTitle index="11" title="What's next" icon={<Rocket />} />
              <ul className="space-y-2">
                {project.futureImprovements.map((item) => (
                  <li
                    key={item}
                    className="relative pl-3.5 text-[12.5px] leading-relaxed text-muted-foreground"
                  >
                    <ArrowRight className="absolute left-0 top-[0.3em] size-3 text-accent" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {project.lessonsLearned.length > 0 && (
            <section>
              <SectionTitle index="12" title="Lessons learned" icon={<Lightbulb />} />
              <ul className="space-y-2">
                {project.lessonsLearned.map((item) => (
                  <li
                    key={item}
                    className="relative pl-3.5 text-[12.5px] leading-relaxed text-muted-foreground"
                  >
                    <span className="absolute left-0 top-[0.6em] size-1 rounded-full bg-accent" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <nav
        aria-label="More projects"
        className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
      >
        <Button asChild variant="outline" size="sm">
          <Link href="/projects">
            <ArrowLeft /> All projects
          </Link>
        </Button>
        {otherProjects[0] && (
          <Button asChild variant="ghost" size="sm">
            <Link href={`/projects/${otherProjects[0].slug}`}>
              Next: {otherProjects[0].title}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </nav>
    </div>
  );
}
