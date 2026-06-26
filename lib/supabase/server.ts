import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/**
 * Server-only Supabase client backed by the service role key.
 *
 * The service role key bypasses Row-Level Security, so it MUST never reach the
 * browser. It is read from a non-public env var and this module is only ever
 * imported by server actions.
 *
 * The client is created per call (no module-level singleton) so importing this
 * module never opens a connection at load time — that keeps the smoke test,
 * which imports the action graph, free of env-var dependencies.
 */
export function getServiceClient(): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Supabase server client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
