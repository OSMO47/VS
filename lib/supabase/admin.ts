import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

// Service-role client: bypasses RLS. Never import this from client
// components or expose SUPABASE_SERVICE_ROLE_KEY to the browser.
// Used only by the Stripe webhook (to update purchases) and the
// reader route (to mint signed Storage URLs after verifying purchase).
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
