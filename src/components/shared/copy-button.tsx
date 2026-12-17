"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { usePreferences } from "@/components/layout/preferences-provider";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  successMessage?: string;
  showLabel?: boolean;
}

export function CopyButton({
  value,
  label = "Copy",
  className,
  successMessage = "Copied to clipboard",
  showLabel = true,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { playSound } = usePreferences();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      playSound("success");
      toast.success(successMessage);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy — please select and copy manually.");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={showLabel ? undefined : label}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
      {showLabel && <span>{copied ? "Copied" : label}</span>}
    </button>
  );
}
