import Link from "next/link";
import { ArrowLeft, Compass, FolderGit2, Home, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";

const SUGGESTIONS = [
  { href: "/", label: "Home", icon: <Home /> },
  { href: "/projects", label: "Projects", icon: <FolderGit2 /> },
  { href: "/blog", label: "Blog", icon: <PenLine /> },
];

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center pb-20 pt-16 text-center sm:pt-24">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
        404 · page not found
      </p>
      <h1 className="mt-3 font-mono text-6xl font-semibold tracking-tight text-foreground sm:text-7xl">
        4<span className="text-accent">0</span>4
      </h1>
      <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted-foreground">
        This route doesn&apos;t exist — maybe it moved, or maybe the link had a typo. Try one of
        these instead, or open the terminal and type{" "}
        <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[12px] text-foreground">
          help
        </code>
        .
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Button asChild size="sm">
          <Link href="/">
            <ArrowLeft /> Back home
          </Link>
        </Button>
        {SUGGESTIONS.map((item) => (
          <Button key={item.href} asChild variant="outline" size="sm">
            <Link href={item.href}>
              {item.icon}
              {item.label}
            </Link>
          </Button>
        ))}
      </div>

      <p className="mt-8 inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
        <Compass className="size-3.5" />
        Tip: press <kbd className="kbd">⌘</kbd> <kbd className="kbd">K</kbd> anywhere for search
      </p>
    </div>
  );
}
