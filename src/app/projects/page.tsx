import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FolderGit2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { TechIconList } from "@/components/shared/tech-icon";
import { Badge } from "@/components/ui/badge";
import { publishedProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects and case studies by Md Anas Sabah — Dev Finder, Walk Wardrobe and more full-stack, real-time and AI engineering work.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader title="Things I've built" />

      <div className="grid gap-5">
        {publishedProjects.map((project) => (
          <article
            key={project.slug}
            className="surface-card group overflow-hidden transition-colors duration-200 hover:border-border-strong"
          >
            <Link
              href={`/projects/${project.slug}`}
              className="relative block aspect-[16/8.5] overflow-hidden border-b border-border bg-surface-muted outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              aria-label={`${project.title} case study`}
            >
              <Image
                src={project.cover}
                alt={project.coverAlt}
                fill
                sizes="(max-width: 800px) 100vw, 760px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute left-3 top-3 flex gap-1.5">
                <Badge className="border-white/20 bg-black/55 text-white backdrop-blur-sm">
                  {project.status}
                </Badge>
                <Badge className="border-white/20 bg-black/55 text-white backdrop-blur-sm">
                  {project.category}
                </Badge>
              </span>
            </Link>

            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-[17px] font-semibold tracking-tight text-foreground">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="rounded-md outline-none transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {project.title}
                  </Link>
                </h2>
                {project.links.github && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:border-accent/45 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <FolderGit2 className="size-3.5" />
                    Source
                    <ArrowUpRight className="size-3" />
                  </a>
                )}
              </div>

              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                {project.description}
              </p>

              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="inline-flex items-center gap-1.5 text-[12px] text-foreground/80"
                  >
                    <span className="size-1 rounded-full bg-accent" aria-hidden />
                    {highlight}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
                <TechIconList slugs={project.tech} size="sm" />
                <Link
                  href={`/projects/${project.slug}`}
                  className="group/link inline-flex items-center gap-1 rounded-md text-xs font-medium text-accent transition-colors hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Read the case study
                  <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-6 text-center text-[11.5px] leading-relaxed text-muted-foreground">
        More case studies are being written up as details are verified. Nothing unconfirmed is
        published here.
      </p>
    </div>
  );
}
