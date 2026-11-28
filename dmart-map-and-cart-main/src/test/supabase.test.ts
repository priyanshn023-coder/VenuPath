import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Supabase client configuration", () => {
  it("reports missing project credentials instead of creating a fake client", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "");

    const { getSupabaseClient } = await import("@/lib/supabase");

    expect(() => getSupabaseClient()).toThrow(
      "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.",
    );
  });

  it("creates and reuses a client when both credentials are configured", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-publishable-key");

    const { getSupabaseClient } = await import("@/lib/supabase");
    const client = getSupabaseClient();

    expect(client).toBe(getSupabaseClient());
  });
});
