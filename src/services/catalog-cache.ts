import type { CatalogSnapshot } from "./supabase-data";

const CACHE_KEY = "dmart-catalog-cache-v1";
const MAX_AGE_MS = 5 * 60 * 1000;

type CachedCatalog = { savedAt: number; snapshot: CatalogSnapshot };

export function readCatalogCache(): { snapshot: CatalogSnapshot; fresh: boolean } | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<CachedCatalog> | null;
    const snapshot = parsed?.snapshot;
    if (
      typeof parsed?.savedAt !== "number" ||
      !snapshot ||
      !Array.isArray(snapshot.products) ||
      !Array.isArray(snapshot.categories) ||
      typeof snapshot.layout !== "object" ||
      snapshot.layout === null
    ) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }

    return { snapshot, fresh: Date.now() - parsed.savedAt < MAX_AGE_MS };
  } catch {
    sessionStorage.removeItem(CACHE_KEY);
    return null;
  }
}

export function writeCatalogCache(snapshot: CatalogSnapshot): void {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), snapshot } satisfies CachedCatalog),
    );
  } catch {
    // Storage can be full or blocked; the live data still works without the cache.
  }
}

export function clearCatalogCache(): void {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}
