"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  ChevronDown,
  FileText,
  FolderGit2,
  Home,
  Info,
  Menu,
  MessageSquare,
  PenLine,
  Search,
  Star,
  Briefcase,
} from "lucide-react";
import { Wordmark } from "@/components/shared/wordmark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useUI } from "@/components/layout/ui-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { mainRoutes, moreNavItems, navItems } from "@/config/site";
import { cn } from "@/lib/utils";
import { useIsMac } from "@/hooks/use-mounted";

const ROUTE_ICONS: Record<string, React.ReactNode> = {
  "/": <Home />,
  "/about": <Info />,
  "/work": <Briefcase />,
  "/projects": <FolderGit2 />,
  "/resume": <FileText />,
  "/blog": <PenLine />,
  "/guestbook": <MessageSquare />,
  "/books": <BookOpen />,
  "/favourites": <Star />,
};

const MORE_ICONS: Record<string, React.ReactNode> = {
  "/projects": <FolderGit2 />,
  "/resume": <FileText />,
  "/blog": <PenLine />,
  "/guestbook": <MessageSquare />,
  "/books": <BookOpen />,
  "/favourites": <Star />,
};

function isRouteActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { setCommandOpen } = useUI();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMac = useIsMac();

  // Close the mobile menu when the route changes (adjust state during render
  // instead of in an effect, per the React docs pattern).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  const moreActive = moreNavItems.some((item) => isRouteActive(pathname, item.href));

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-14 items-center justify-between gap-3">
        <Wordmark />

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-0.5 md:flex">
          {navItems.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-surface-muted text-foreground"
                    : "text-muted-foreground hover:bg-surface-muted/70 hover:text-foreground",
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-[11px] left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "group relative inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-medium outline-none transition-colors hover:bg-surface-muted/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-surface-muted data-[state=open]:text-foreground",
                  moreActive ? "bg-surface-muted text-foreground" : "text-muted-foreground",
                )}
              >
                More
                <ChevronDown className="size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                {moreActive && (
                  <span className="absolute -bottom-[11px] left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-accent" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 p-1.5">
              {moreNavItems.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link
                    href={item.href}
                    className={cn(
                      "items-start py-2",
                      isRouteActive(pathname, item.href) && "bg-accent-soft/60 text-accent",
                    )}
                  >
                    <span className="mt-0.5">{MORE_ICONS[item.href]}</span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[13px] font-medium leading-none">{item.label}</span>
                      <span className="text-[11px] leading-snug text-muted-foreground">
                        {item.description}
                      </span>
                    </span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command palette and search"
            className="group inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-surface/70 px-2.5 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="size-3.5" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="kbd hidden lg:inline-flex">{isMac ? "⌘K" : "Ctrl K"}</kbd>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            <Menu className="size-4.5" />
          </button>
        </div>
      </div>

      {/* Mobile navigation dialog */}
      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent className="max-w-sm gap-0 p-0">
          <VisuallyHidden asChild>
            <DialogTitle>Navigation</DialogTitle>
          </VisuallyHidden>
          <VisuallyHidden asChild>
            <DialogDescription>Browse portfolio pages.</DialogDescription>
          </VisuallyHidden>
          <nav aria-label="Mobile" className="p-2">
            <p className="px-2.5 pb-1 pt-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Explore
            </p>
            <ul className="space-y-0.5">
              {mainRoutes.map((item) => {
                const active = isRouteActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm transition-colors [&_svg]:size-4 [&_svg]:text-muted-foreground",
                        active
                          ? "bg-accent-soft text-accent [&_svg]:text-accent"
                          : "text-foreground hover:bg-surface-muted",
                      )}
                    >
                      {ROUTE_ICONS[item.href]}
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-1.5 border-t border-border pt-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCommandOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <Search className="size-4" />
                Search & commands
                <kbd className="kbd ml-auto">⌘K</kbd>
              </button>
            </div>
          </nav>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export { BookMarked };
