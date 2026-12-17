"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app error]", error);
  }, [error]);

  return (
    <div className="container-page flex flex-col items-center justify-center pb-20 pt-16 text-center sm:pt-24">
      <span className="grid size-12 place-items-center rounded-2xl border border-danger/25 bg-danger/10 text-danger">
        <AlertTriangle className="size-5" />
      </span>
      <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        Something went wrong on this page.
      </h1>
      <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
        An unexpected error interrupted the page. Nothing you did caused it — try again, or head
        back home. If it keeps happening, email me and mention what you were doing.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-[10.5px] text-muted-foreground">
          Error reference: {error.digest}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Button type="button" size="sm" onClick={() => reset()}>
          <RotateCcw /> Try again
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/">
            <Home /> Back home
          </Link>
        </Button>
      </div>
    </div>
  );
}
