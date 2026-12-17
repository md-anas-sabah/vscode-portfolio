"use client";

import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Mail,
  MessageCircle,
  SquareTerminal,
} from "lucide-react";
import {
  DevToIcon,
  GitHubIcon,
  LinkedInIcon,
} from "@/components/shared/brand-icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useUI } from "@/components/layout/ui-provider";
import { siteConfig } from "@/config/site";

/** Red petal decoration sitting on the top-right edge of the "Let's Talk" pill. */
function RedPetal() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="pointer-events-none absolute -right-1.5 -top-2.5 size-[18px] rotate-[28deg] drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]"
    >
      <path
        d="M12 2.5c3.4 3.2 5.6 6.3 5.6 9.6a5.6 5.6 0 1 1-11.2 0c0-3.3 2.2-6.4 5.6-9.6Z"
        fill="#ef4444"
      />
      <path
        d="M12 6.2c-1.3 1.9-2.1 3.7-2.1 5.4"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Pill CTAs: black Resume button and outlined Let's Talk button. */
export function HeroActions() {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2.5">
      <Link
        href="/resume"
        className="inline-flex h-9 items-center gap-2 rounded-full bg-[#111214] px-4 text-[13px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]"
      >
        <FileText className="size-4" />
        Resume
      </Link>
      <Link
        href="/#contact"
        className="inline-flex h-9 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-[13px] font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]"
      >
        <MessageCircle className="size-4" />
        Let&apos;s Talk
        <RedPetal />
      </Link>
    </div>
  );
}

const socialLinkClass =
  "inline-flex size-8 items-center justify-center rounded-lg text-foreground/75 transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-[18px]";

/** "More about me →" link and the compact row of social/utility icons. */
export function HeroSocials() {
  const { setTerminalOpen } = useUI();

  return (
    <div className="mt-5">
      <Link
        href="/about"
        className="group inline-flex items-center gap-2 rounded-md text-[13.5px] font-medium text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        More about me
        <ArrowRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-foreground" />
      </Link>

      <div
        className="mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2"
        aria-label="Social links and quick actions"
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={siteConfig.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className={socialLinkClass}
            >
              <LinkedInIcon />
            </a>
          </TooltipTrigger>
          <TooltipContent>LinkedIn</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={siteConfig.github.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className={socialLinkClass}
            >
              <GitHubIcon />
            </a>
          </TooltipTrigger>
          <TooltipContent>GitHub</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={siteConfig.devto.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="DEV Community profile"
              className={socialLinkClass}
            >
              <DevToIcon />
            </a>
          </TooltipTrigger>
          <TooltipContent>DEV Community</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={`mailto:${siteConfig.email}`}
              aria-label={`Email ${siteConfig.email}`}
              className={socialLinkClass}
            >
              <Mail />
            </a>
          </TooltipTrigger>
          <TooltipContent>Email me</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Link href="/resume" aria-label="View resume" className={socialLinkClass}>
              <FileText />
            </Link>
          </TooltipTrigger>
          <TooltipContent>Resume</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              aria-label="Open interactive terminal"
              className={socialLinkClass}
            >
              <SquareTerminal />
            </button>
          </TooltipTrigger>
          <TooltipContent>Open terminal · Alt+T</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
