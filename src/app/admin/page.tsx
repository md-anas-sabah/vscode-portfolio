import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { AdminSignIn } from "@/components/admin/admin-sign-in";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Button } from "@/components/ui/button";
import { getAuthUser, getSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/config";
import { isAdminUser } from "@/lib/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true },
};

async function signOutAction() {
  "use server";
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out failures during redirect.
    }
  }
  redirect("/admin");
}

export default async function AdminPage() {
  if (!isSupabaseConfigured() || !hasSupabaseAdmin()) {
    return (
      <div className="container-page pb-16 pt-8">
        <div className="surface-card p-5 sm:p-6">
          <span className="grid size-10 place-items-center rounded-xl border border-border bg-surface-muted text-warning">
            <ShieldAlert className="size-4.5" />
          </span>
          <h1 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
            Admin isn&apos;t configured yet
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            The admin dashboard needs Supabase auth plus the server-only service role key.
            Add <span className="font-mono text-[11.5px]">NEXT_PUBLIC_SUPABASE_URL</span>,{" "}
            <span className="font-mono text-[11.5px]">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</span>{" "}
            and <span className="font-mono text-[11.5px]">SUPABASE_SECRET_KEY</span> to your
            environment, apply the SQL migrations in <span className="font-mono text-[11.5px]">supabase/migrations</span>{" "}
            and enable the GitHub/Google OAuth providers. Full steps are in{" "}
            <span className="font-mono text-[11.5px]">MANUAL_SETUP.md</span>.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const user = await getAuthUser();

  if (!user) {
    return (
      <div className="container-page pb-16 pt-8">
        <div className="mx-auto max-w-lg">
          <AdminSignIn />
        </div>
      </div>
    );
  }

  const admin = await isAdminUser(user);

  if (!admin) {
    return (
      <div className="container-page pb-16 pt-8">
        <div className="surface-card p-5 sm:p-6">
          <span className="grid size-10 place-items-center rounded-xl border border-border bg-surface-muted text-warning">
            <ShieldAlert className="size-4.5" />
          </span>
          <h1 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
            This account isn&apos;t an admin
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            You&apos;re signed in as{" "}
            <span className="font-mono text-[11.5px] text-foreground">{user.email}</span>, which
            isn&apos;t listed in <span className="font-mono text-[11.5px]">ADMIN_EMAILS</span>{" "}
            and doesn&apos;t have a row in <span className="font-mono text-[11.5px]">portfolio_admins</span>.
            If this is your account, update the environment variable or insert a row, then sign
            in again.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <form action={signOutAction}>
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
            <Button asChild variant="ghost" size="sm">
              <Link href="/guestbook">
                <ShieldCheck /> Go to guestbook
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const meta = (user.user_metadata ?? {}) as { full_name?: string; name?: string };
  const name = meta.full_name || meta.name || user.email?.split("@")[0] || "Anas";

  return (
    <div className="container-page pb-16 pt-8">
      <AdminDashboard
        name={name}
        email={user.email ?? ""}
        signOutAction={signOutAction}
      />
    </div>
  );
}
