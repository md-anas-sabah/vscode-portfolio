"use client";

import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { GitHubIcon, GoogleIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

/** OAuth entry point used by the admin sign-in screen. */
export function AdminSignIn() {
  const [pending, setPending] = useState<string | null>(null);

  const signIn = async (provider: "github" | "google") => {
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase isn't configured.");
      return;
    }
    setPending(provider);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/auth/callback?next=/admin` },
      });
      if (error) {
        toast.error("Could not start sign-in.");
        setPending(null);
      }
    } catch {
      toast.error("Could not start sign-in.");
      setPending(null);
    }
  };

  return (
    <div className="surface-card p-5 sm:p-6">
      <span className="grid size-10 place-items-center rounded-xl border border-border bg-surface-muted text-accent">
        <ShieldCheck className="size-4.5" />
      </span>
      <h2 className="mt-3 text-base font-semibold tracking-tight text-foreground">
        Admin sign in
      </h2>
      <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-muted-foreground">
        The dashboard is limited to the site owner. Sign in with the GitHub or Google account
        whose email is listed in <span className="font-mono text-[11.5px]">ADMIN_EMAILS</span>{" "}
        (or in the <span className="font-mono text-[11.5px]">portfolio_admins</span> table).
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={() => void signIn("github")} disabled={pending !== null}>
          {pending === "github" ? <Loader2 className="animate-spin" /> : <GitHubIcon className="size-3.5" />}
          Continue with GitHub
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void signIn("google")}
          disabled={pending !== null}
        >
          {pending === "google" ? <Loader2 className="animate-spin" /> : <GoogleIcon className="size-3.5" />}
          Continue with Google
        </Button>
      </div>
    </div>
  );
}
