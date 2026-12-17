import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  children?: ReactNode;
}

export function PageHeader({
  title,
  description,
  backHref,
  backLabel = "Back",
  children,
}: PageHeaderProps) {
  return (
    <header className="mb-9">
      {backHref && (
        <Link
          href={backHref}
          className="mb-5 inline-flex items-center gap-1.5 rounded-md font-mono text-[11.5px] text-muted-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-3.5" />
          {backLabel}
        </Link>
      )}
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {children && <div className="mt-4">{children}</div>}
    </header>
  );
}
