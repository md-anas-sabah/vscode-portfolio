import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FolderGit2 } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { TechIconList } from "@/components/shared/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { publishedProjects } from "@/data/projects";

export function FeaturedProjects() {
  const featured = publishedProjects.filter((p) => p.featured);
  if (featured.length === 0) return null;

  return (
    <section aria-labelledby="featured-projects-heading">
      <SectionHeading
        index="03"
        eyebrow="selected work"
        title="Featured projects"
        description="Case studies for things I've designed, built and shipped end to end."
        action={
          <Button asChild variant="ghost" size="xs">
            <Link href="/projects">
              All projects
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {featured.map((project) => (
          <article
            key={project.slug}
            className="surface-card group flex flex-col overflow-hidden transition-colors duration-200 hover:border-border-strong"
          >
            <Link
              href={`/projects/${project.slug}`}
              className="relative block aspect-[16/9] overflow-hidden border-b border-border bg-surface-muted outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              aria-label={`${project.title} case study`}
            >
              <Image
                src={project.cover}
                alt={project.coverAlt}
                fill
                sizes="(max-width: 640px) 100vw, 380px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute left-2.5 top-2.5">
                <Badge className="border-white/20 bg-black/55 text-white backdrop-blur-sm">
                  {project.status}
                </Badge>
              </span>
            </Link>

            <div className="flex flex-1 flex-col p-3.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[14.5px] font-semibold tracking-tight text-foreground">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="rounded-md outline-none transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {project.title}
                  </Link>
                </h3>
                {project.links.github && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} on GitHub`}
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <FolderGit2 className="size-3.5" />
                  </a>
                )}
              </div>

              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                {project.description}
              </p>

              <ul className="mt-3 space-y-1">
                {project.highlights.slice(0, 2).map((highlight) => (
                  <li
                    key={highlight}
                    className="relative pl-3 text-[12px] leading-relaxed text-foreground/80"
                  >
                    <span
                      className="absolute left-0 top-[0.6em] size-1 rounded-full bg-accent"
                      aria-hidden
                    />
                    {highlight}
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 [margin-top:1rem]">
                <TechIconList slugs={project.tech} size="sm" />
                <Link
                  href={`/projects/${project.slug}`}
                  className="group/link inline-flex shrink-0 items-center gap-1 rounded-md text-[12px] font-medium text-accent transition-colors hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Read case study
                  <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
