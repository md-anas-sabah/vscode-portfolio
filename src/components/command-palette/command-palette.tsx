"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Bird,
  BookOpen,
  FolderGit2,
  FileText,
  Home,
  Info,
  Keyboard,
  Mail,
  Moon,
  Music,
  PenLine,
  RefreshCw,
  Rss,
  Search,
  Smartphone,
  SquareTerminal,
  Star,
  Sun,
  Volume2,
  Monitor,
  Briefcase,
  MessageSquare,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useUI } from "@/components/layout/ui-provider";
import { usePreferences } from "@/components/layout/preferences-provider";
import { useThemeTransition } from "@/hooks/use-theme-transition";
import { GitHubIcon, LinkedInIcon } from "@/components/shared/brand-icons";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface PaletteItem {
  id: string;
  label: string;
  group: string;
  icon: React.ReactNode;
  shortcut?: string;
  keywords?: string;
  perform: () => void;
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="kbd ml-auto">{children}</kbd>;
}

export function CommandPalette() {
  const { commandOpen, setCommandOpen, setTerminalOpen } = useUI();
  const { resolvedTheme } = useTheme();
  const setThemeAnimated = useThemeTransition();
  const router = useRouter();
  const { sound, haptics, pet, toggleSound, toggleHaptics, togglePet } =
    usePreferences();

  const close = useCallback(() => setCommandOpen(false), [setCommandOpen]);

  const go = useCallback(
    (href: string) => {
      close();
      router.push(href);
    },
    [close, router],
  );

  const openExternal = useCallback(
    (href: string) => {
      close();
      window.open(href, "_blank", "noopener,noreferrer");
    },
    [close],
  );

  const items = useMemo<PaletteItem[]>(() => {
    const nav: PaletteItem[] = [
      {
        id: "nav-reload",
        label: "Reload page",
        group: "Navigation",
        icon: <RefreshCw />,
        keywords: "refresh browser",
        perform: () => {
          close();
          window.location.reload();
        },
      },
      { id: "nav-home", label: "Home", group: "Navigation", icon: <Home />, shortcut: "G H", keywords: "start index", perform: () => go("/") },
      { id: "nav-about", label: "About", group: "Navigation", icon: <Info />, shortcut: "G A", keywords: "bio story journey", perform: () => go("/about") },
      { id: "nav-work", label: "Work Experience", group: "Navigation", icon: <Briefcase />, shortcut: "G W", keywords: "career jobs connie marqait growhut", perform: () => go("/work") },
      { id: "nav-projects", label: "Projects", group: "Navigation", icon: <FolderGit2 />, shortcut: "G P", keywords: "dev finder walk wardrobe case study", perform: () => go("/projects") },
      { id: "nav-blog", label: "Blog", group: "Navigation", icon: <PenLine />, shortcut: "G B", keywords: "articles writing devto posts", perform: () => go("/blog") },
      { id: "nav-guestbook", label: "Guestbook", group: "Navigation", icon: <MessageSquare />, shortcut: "G G", keywords: "sign notes messages", perform: () => go("/guestbook") },
      { id: "nav-resume", label: "Resume", group: "Navigation", icon: <FileText />, shortcut: "G R", keywords: "cv pdf download", perform: () => go("/resume") },
      { id: "nav-books", label: "Books", group: "Navigation", icon: <BookOpen />, shortcut: "G K", keywords: "bookshelf reading", perform: () => go("/books") },
      { id: "nav-favourites", label: "Favourites", group: "Navigation", icon: <Star />, shortcut: "G F", keywords: "movies series films", perform: () => go("/favourites") },
      {
        id: "nav-terminal",
        label: "Open Terminal",
        group: "Navigation",
        icon: <SquareTerminal />,
        shortcut: "Alt T",
        keywords: "console shell cli command line",
        perform: () => {
          close();
          setTerminalOpen(true);
        },
      },
    ];

    const social: PaletteItem[] = [
      { id: "social-github", label: "GitHub", group: "Social links", icon: <GitHubIcon className="size-4" />, keywords: "code repositories md-anas-sabah", perform: () => openExternal(siteConfig.github.url) },
      { id: "social-linkedin", label: "LinkedIn", group: "Social links", icon: <LinkedInIcon className="size-4" />, keywords: "work profile connect", perform: () => openExternal(siteConfig.linkedin.url) },
      { id: "social-email", label: "Email", group: "Social links", icon: <Mail />, keywords: `mail contact ${siteConfig.email}`, perform: () => openExternal(`mailto:${siteConfig.email}`) },
      { id: "social-devto", label: "DEV Community", group: "Social links", icon: <Rss />, keywords: "blog dev.to writing mdanassabah", perform: () => openExternal(siteConfig.devto.url) },
      {
        id: "social-music",
        label: "Music playlist",
        group: "Social links",
        icon: <Music />,
        keywords: "songs player audio on repeat",
        perform: () => go("/#music"),
      },
    ];

    const appearance: PaletteItem[] = [
      {
        id: "theme-toggle",
        label: "Toggle theme",
        group: "Appearance",
        icon: resolvedTheme === "dark" ? <Sun /> : <Moon />,
        keywords: "dark light switch mode",
        perform: () => {
          setThemeAnimated(resolvedTheme === "dark" ? "light" : "dark");
          toast.success(`Theme switched to ${resolvedTheme === "dark" ? "light" : "dark"} mode`);
          close();
        },
      },
      {
        id: "theme-light",
        label: "Light mode",
        group: "Appearance",
        icon: <Sun />,
        keywords: "theme bright day",
        perform: () => {
          setThemeAnimated("light");
          close();
        },
      },
      {
        id: "theme-dark",
        label: "Dark mode",
        group: "Appearance",
        icon: <Moon />,
        keywords: "theme night dim",
        perform: () => {
          setThemeAnimated("dark");
          close();
        },
      },
      {
        id: "theme-system",
        label: "System theme",
        group: "Appearance",
        icon: <Monitor />,
        keywords: "theme auto os",
        perform: () => {
          setThemeAnimated("system");
          close();
        },
      },
    ];

    const feedback: PaletteItem[] = [
      {
        id: "feedback-sound",
        label: `Toggle sound effects (${sound ? "on" : "off"})`,
        group: "Feedback",
        icon: <Volume2 />,
        keywords: "audio click mute volume sfx",
        perform: () => {
          close();
          toggleSound();
          toast.success(`Sound effects ${sound ? "off" : "on"}`);
        },
      },
      {
        id: "feedback-haptics",
        label: `Toggle haptics (${haptics ? "on" : "off"})`,
        group: "Feedback",
        icon: <Smartphone />,
        keywords: "vibration mobile buzz",
        perform: () => {
          close();
          toggleHaptics();
          toast.success(`Haptics ${haptics ? "off" : "on"}`);
        },
      },
      {
        id: "feedback-pet",
        label: `Toggle Mittu the parrot (${pet ? "on" : "off"})`,
        group: "Feedback",
        icon: <Bird />,
        keywords: "pet companion bird hide show",
        perform: () => {
          close();
          togglePet();
          toast.success(`Mittu ${pet ? "is hiding" : "is back"}`);
        },
      },
    ];

    return [...nav, ...social, ...appearance, ...feedback];
  }, [
    close,
    go,
    openExternal,
    resolvedTheme,
    setTerminalOpen,
    setThemeAnimated,
    sound,
    haptics,
    pet,
    toggleSound,
    toggleHaptics,
    togglePet,
  ]);

  const groups = useMemo(() => {
    const order = ["Navigation", "Social links", "Appearance", "Feedback"];
    return order.map((name) => ({ name, items: items.filter((i) => i.group === name) }));
  }, [items]);

  // Reset cmdk search when reopened
  useEffect(() => {
    if (!commandOpen) return;
  }, [commandOpen]);

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="top-[12vh] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 sm:rounded-2xl [&[data-state=open]]:animate-none">
        <VisuallyHidden asChild>
          <DialogTitle>Command palette</DialogTitle>
        </VisuallyHidden>
        <VisuallyHidden asChild>
          <DialogDescription>
            Search pages, social links, appearance and feedback settings.
          </DialogDescription>
        </VisuallyHidden>
        <Command
          label="Command palette"
          className="flex max-h-[min(70vh,540px)] flex-col overflow-hidden rounded-2xl bg-surface"
          loop
        >
          <div className="flex items-center gap-2 border-b border-border px-3.5">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <Command.Input
              autoFocus
              placeholder="Type a command or search…"
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
            />
            <kbd className="kbd hidden sm:inline-flex">ESC</kbd>
          </div>
          <Command.List className="max-h-[min(58vh,440px)] overflow-y-auto overscroll-contain p-2">
            <Command.Empty className="px-3 py-10 text-center text-sm text-muted-foreground">
              No results found. Try “projects”, “theme” or “github”.
            </Command.Empty>
            {groups.map((group) => (
              <Command.Group
                key={group.name}
                heading={group.name}
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:text-[10.5px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-items]]:flex [&_[cmdk-group-items]]:flex-col [&_[cmdk-group-items]]:gap-0.5"
              >
                {group.items.map((item) => (
                  <Command.Item
                    key={item.id}
                    value={`${item.label} ${item.keywords ?? ""}`}
                    onSelect={item.perform}
                    className={cn(
                      "group flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-foreground outline-none transition-colors",
                      "data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent",
                      "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground group-data-[selected=true]:[&_svg]:text-accent",
                    )}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                    {item.shortcut ? (
                      <Kbd>{item.shortcut}</Kbd>
                    ) : item.group === "Social links" ? (
                      <ArrowUpRight className="ml-auto size-3.5 opacity-50" />
                    ) : null}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
          <div className="flex items-center justify-between gap-2 border-t border-border bg-surface-muted/50 px-3.5 py-2 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Keyboard className="size-3.5" />
              <kbd className="kbd">↑</kbd>
              <kbd className="kbd">↓</kbd> navigate
              <kbd className="kbd ml-1">↵</kbd> select
            </span>
            <span className="hidden items-center gap-1 sm:inline-flex">
              <kbd className="kbd">⌘</kbd>
              <kbd className="kbd">K</kbd>
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
