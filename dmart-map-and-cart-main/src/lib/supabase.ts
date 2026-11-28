import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

type SupabaseClientInstance = ReturnType<typeof createClient<Database>>;

let supabaseClient: SupabaseClientInstance | undefined;

export function getSupabaseClient(): SupabaseClientInstance {
  if (supabaseClient) return supabaseClient;

  const url = import.meta.env["VITE_SUPABASE_URL"]?.trim();
  const anonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"]?.trim();

  if (
    !url ||
    !anonKey ||
    url === "YOUR_SUPABASE_PROJECT_URL" ||
    anonKey === "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY"
  ) {
    throw new Error(
      "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.",
    );
  }

  supabaseClient = createClient<Database>(url, anonKey);
  return supabaseClient;
}
