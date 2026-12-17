import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { hasSupabaseAdmin, supabaseUrl } from "./config";

let adminClient: SupabaseClient | null = null;

/**
 * Service-role Supabase client. Never import this module into a Client
 * Component; `server-only` enforces that at build time.
 */
export function createAdminClient(): SupabaseClient | null {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!hasSupabaseAdmin() || !secret) return null;
  if (!adminClient) {
    adminClient = createClient(supabaseUrl, secret, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
  }
  return adminClient;
}
