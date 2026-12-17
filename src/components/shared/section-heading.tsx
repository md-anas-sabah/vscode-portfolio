import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  as?: "h2" | "h3";
}

export function SectionHeading({
  title,
  description,
  action,
  className,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <div className={cn("mb-5 flex items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {/* {(index || eyebrow) && (
          <p className="eyebrow mb-1.5 flex items-center gap-2">
            {index && <span className="text-accent">{index}</span>}
            {index && eyebrow && <span className="h-px w-4 bg-border-strong" aria-hidden />}
            {eyebrow && <span>{eyebrow}</span>}
          </p>
        )} */}
        <Heading className="text-[17px] font-semibold tracking-tight text-foreground sm:text-lg">
          {title}
        </Heading>
        {description && (
          <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 pb-0.5">{action}</div>}
    </div>
  );
}
