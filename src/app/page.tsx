import { Suspense } from "react";
import { ProfileHero } from "@/components/homepage/profile-hero";
import { FeaturedProjects } from "@/components/homepage/featured-projects";
import { AchievementsSection } from "@/components/homepage/achievements-section";
import { TechStackSection } from "@/components/homepage/tech-stack-section";
import { FeaturedBlogs } from "@/components/homepage/featured-blogs";
import { GuestbookPreview } from "@/components/guestbook/guestbook-preview";
import { ContactSection } from "@/components/contact/contact-section";
import { WebsiteInsights } from "@/components/analytics/website-insights";
import { QuoteRotator } from "@/components/homepage/quote-rotator";
import { VisitorCounter } from "@/components/analytics/visitor-counter";
import { ExperienceAccordion } from "@/components/work/experience-accordion";
import { Reveal } from "@/components/shared/reveal";
import { experiences } from "@/data/experiences";
import { getAnalyticsSummary } from "@/lib/analytics/summary";

export const revalidate = 300;

function SectionSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="surface-card space-y-2.5 p-4" aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-3 animate-pulse rounded bg-surface-muted" style={{ width: `${90 - i * 14}%` }} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const summary = await getAnalyticsSummary(7);

  return (
    <div className="container-page space-y-14 pb-16 pt-1 sm:space-y-16">
      <ProfileHero />

      {/* Experience */}
      <Reveal>
        <section aria-labelledby="experience-heading">
          <div className="mb-5">
            <h2
              id="experience-heading"
              className="text-[22px] font-bold leading-tight tracking-[-0.025em] text-foreground"
            >
              Experience
            </h2>
          </div>
          <ExperienceAccordion experiences={experiences} showAllLink />
        </section>
      </Reveal>

      <Reveal>
        <FeaturedProjects />
      </Reveal>

      <Reveal>
        <AchievementsSection />
      </Reveal>

      <Reveal>
        <TechStackSection />
      </Reveal>

      <Reveal>
        <Suspense fallback={<SectionSkeleton lines={5} />}>
          <FeaturedBlogs />
        </Suspense>
      </Reveal>

      <Reveal>
        <Suspense fallback={<SectionSkeleton lines={4} />}>
          <GuestbookPreview />
        </Suspense>
      </Reveal>

      <Reveal>
        <QuoteRotator />
      </Reveal>

      <Reveal>
        <ContactSection />
      </Reveal>

      <Reveal>
        <WebsiteInsights initialSummary={summary} />
      </Reveal>

      <div className="flex justify-center pt-2">
        <VisitorCounter
          totalVisitors={summary.totalVisitors}
          configured={summary.configured}
          hasData={summary.hasData}
        />
      </div>
    </div>
  );
}
