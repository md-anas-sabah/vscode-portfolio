import { Heart, Rocket } from "lucide-react";
import { Suspense } from "react";
import { RotatingBanner } from "@/components/homepage/rotating-banner";
import { ProfileAvatar } from "@/components/homepage/profile-avatar";
import { HeroClock } from "@/components/homepage/live-clock";
import { RotatingRole } from "@/components/homepage/rotating-role";
import { HeroActions, HeroSocials } from "@/components/homepage/hero-actions";
import { HeroMusicCard } from "@/components/music/hero-music-card";
import {
  HeroContributions,
  HeroContributionsSkeleton,
} from "@/components/homepage/hero-contributions";
import { siteConfig } from "@/config/site";

/** Scalloped blue check badge next to the name. */
function VerifiedBadge() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-[20px] shrink-0 drop-shadow-[0_1px_1px_rgba(29,155,240,0.25)] sm:size-[22px]"
    >
      <path
        fill="#1d9bf0"
        d="M12 1.6l2.08 1.86 2.76-.28 1.03 2.58 2.5 1.26-.7 2.68L21.25 12l-1.58 2.3.7 2.68-2.5 1.26-1.03 2.58-2.76-.28L12 22.4l-2.08-1.86-2.76.28-1.03-2.58-2.5-1.26.7-2.68L2.75 12l1.58-2.3-.7-2.68 2.5-1.26 1.03-2.58 2.76.28L12 1.6Z"
      />
      <path
        d="M8.1 12.3l2.6 2.6 5.2-5.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Handwritten "click me!" note with a curved arrow pointing at the avatar. */
function ClickMeHint() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none hidden select-none items-center gap-1 pb-1.5 text-muted-foreground/80 sm:inline-flex"
    >
      <svg
        viewBox="0 0 44 26"
        fill="none"
        className="h-5 w-9 -rotate-6 text-muted-foreground/70"
      >
        <path
          d="M41 19c-7 3-14-1-19-5C17 10 11 8 5 11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M10.5 5.5L4.5 11l6.5 4.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="handwritten -rotate-6 text-[13px] leading-none text-muted-foreground">
        click me!
      </span>
    </span>
  );
}

export function ProfileHero() {
  return (
    <section aria-labelledby="hero-name" className="pt-5">
      {/* Banner + clock tucked under its right edge */}
      <div className="relative">
        <RotatingBanner />
        <div className="hidden sm:absolute sm:right-0 sm:top-full sm:block sm:pt-2.5">
          <HeroClock />
        </div>
      </div>

      {/* Avatar overlapping the banner, with handwritten hint */}
      <div className="relative z-10 -mt-[50px] flex items-end justify-between gap-3 pl-1 sm:-mt-[56px]">
        <div className="flex items-end gap-2.5">
          <ProfileAvatar />
          <ClickMeHint />
        </div>
        <div className="pb-1 sm:hidden">
          <HeroClock />
        </div>
      </div>

      <div className="mt-5 sm:mt-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h1
            id="hero-name"
            className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-[40px]"
          >
            {siteConfig.name}
          </h1>
          <VerifiedBadge />
        </div>

        <RotatingRole />

        <HeroActions />

        <p className="mt-6 max-w-[660px] text-[15px] leading-[1.65] text-foreground/75 sm:text-[16.5px] sm:leading-[1.7]">
          Software Development Engineer with 2+ years of experience building scalable
          full-stack applications, AI-powered products, secure backend systems, and
          real-time communication platforms{" "}
          <Rocket
            aria-hidden="true"
            className="inline-block size-[15px] cursor-pointer align-[-2px] text-foreground/65 transition-colors duration-200 hover:fill-blue-500 hover:text-blue-500"
          />
          . I enjoy taking complex features from architecture to production, making
          them faster, more secure, reliable, and easier to use{" "}
          <Heart
            aria-hidden="true"
            className="inline-block size-[15px] cursor-pointer align-[-2px] text-foreground/65 transition-colors duration-200 hover:fill-red-500 hover:text-red-500"
          />
          .
        </p>

        <HeroSocials />
        <HeroMusicCard />
        <Suspense fallback={<HeroContributionsSkeleton />}>
          <HeroContributions />
        </Suspense>
      </div>
    </section>
  );
}
