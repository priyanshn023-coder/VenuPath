type SupabaseClientInstance = ReturnType<typeof import("@/lib/supabase").getSupabaseClient>;

let clientPromise: Promise<SupabaseClientInstance> | undefined;

/**
 * Loads the Supabase SDK on demand so the ~60 kB client library is not part of the
 * first-load JavaScript bundle. The promise is cached for the lifetime of the tab.
 */
export function loadSupabaseClient(): Promise<SupabaseClientInstance> {
  if (!clientPromise) {
    clientPromise = import("@/lib/supabase").then((module) => module.getSupabaseClient());
    void clientPromise.catch(() => {
      // Let a later call retry if configuration was missing.
      clientPromise = undefined;
    });
  }
  return clientPromise;
}
