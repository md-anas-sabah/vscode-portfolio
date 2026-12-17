import { ArrowUpRight } from "lucide-react";
import { GithubHeatmap } from "@/components/homepage/github-heatmap";
import { Skeleton } from "@/components/ui/input";
import { getContributions } from "@/lib/github";
import { siteConfig } from "@/config/site";

/** Header row shared by the loaded and fallback states. */
function SectionHeader() {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="font-mono text-[12.5px] font-semibold uppercase tracking-[0.24em] text-foreground/70">
        GitHub Activity
      </h2>
      <a
        href={siteConfig.github.url}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-md text-[13px] text-foreground/65 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        @{siteConfig.github.username}
      </a>
    </div>
  );
}

export function HeroContributionsSkeleton() {
  return (
    <div className="mt-10" aria-hidden="true">
      <SectionHeader />
      <div className="overflow-hidden">
        <div className="flex gap-[3px]">
          {Array.from({ length: 44 }).map((_, week) => (
            <div key={week} className="flex shrink-0 flex-col gap-[3px]">
              {Array.from({ length: 7 }).map((__, day) => (
                <Skeleton key={day} className="size-2.5 rounded-[3px]" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Real GitHub contribution calendar rendered directly below the hero music
 * card — sits on the page grid with no card chrome, mirroring the reference
 * layout: uppercase "GITHUB ACTIVITY" label, @handle on the right, month +
 * weekday labels, green cells, and a total/legend row underneath.
 */
export async function HeroContributions() {
  const result = await getContributions();

  return (
    <section aria-label="GitHub Activity" className="mt-10">
      <SectionHeader />
      {result.status === "ok" ? (
        <GithubHeatmap
          weeks={result.weeks}
          total={result.total}
          from={result.from}
          to={result.to}
          username={result.username}
        />
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] leading-relaxed text-foreground/65">
            {result.status === "unconfigured"
              ? "Contribution calendar isn't reachable right now. Set GITHUB_TOKEN in .env.local to load it from the GitHub GraphQL API."
              : "GitHub didn't return the contribution calendar just now. Try again shortly."}
          </p>
          <a
            href={siteConfig.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-1 text-[13px] font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View GitHub profile
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      )}
    </section>
  );
}
