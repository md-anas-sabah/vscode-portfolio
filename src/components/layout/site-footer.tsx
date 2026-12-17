import Link from "next/link";
import { FileText, Home, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon, DevToIcon } from "@/components/shared/brand-icons";
import { Wordmark } from "@/components/shared/wordmark";
import { FooterSignOff } from "@/components/layout/footer-sign-off";
import { siteConfig } from "@/config/site";

const socialLinks = [
  { label: "GitHub", href: siteConfig.github.url, external: true, icon: <GitHubIcon className="size-4" /> },
  { label: "LinkedIn", href: siteConfig.linkedin.url, external: true, icon: <LinkedInIcon className="size-4" /> },
  { label: "DEV Community", href: siteConfig.devto.url, external: true, icon: <DevToIcon className="size-4" /> },
  { label: "Email", href: `mailto:${siteConfig.email}`, external: false, icon: <Mail className="size-4" /> },
  { label: "Resume", href: "/resume", external: false, icon: <FileText className="size-4" /> },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-background/60">
      <div className="container-page py-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-mono text-[13px]">
            <Wordmark />
            <span className="text-border-strong" aria-hidden>|</span>
            <span className="text-muted-foreground">
              © {year} Md Anas Sabah
            </span>
          </div>

          <div className="flex items-center gap-1" aria-label="Social links">
            {socialLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                aria-label={link.label}
                title={link.label}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.icon}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 border-t border-border pt-5 text-[11.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-1.5 rounded-md py-0.5 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Home className="size-3" />
            Home
          </Link>
          <FooterSignOff />
        </div>

        <div className="mt-6 overflow-hidden rounded-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/avatars/mygif.gif"
            alt=""
            aria-hidden="true"
            className="h-auto w-full object-cover mix-blend-multiply dark:mix-blend-normal dark:rounded-xl"
          />
        </div>
      </div>
    </footer>
  );
}
