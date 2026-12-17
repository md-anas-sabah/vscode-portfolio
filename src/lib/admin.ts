import "server-only";

import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

function bootstrapAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "mdanassabah@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Server-side admin check. Authorization is granted only when the user's
 * email is listed in ADMIN_EMAILS or a row exists in portfolio_admins.
 */
export async function isAdminUser(user: User | null | undefined): Promise<boolean> {
  if (!user) return false;
  const email = user.email?.toLowerCase();
  if (email && bootstrapAdminEmails().includes(email)) return true;

  const admin = createAdminClient();
  if (!admin) return false;

  try {
    const { data, error } = await admin
      .from("portfolio_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) return false;
    return Boolean(data);
  } catch {
    return false;
  }
}
