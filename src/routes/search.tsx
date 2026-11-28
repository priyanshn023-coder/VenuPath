import { createFileRoute } from "@tanstack/react-router";
import { SearchView } from "@/components/navigator/customer-views";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): { q?: string; c?: string } => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["c"] === "string" ? { c: search["c"] } : {}),
  }),
  head: () =>
    pageHead(
      "Find a Product",
      "Search demo supermarket products by name, brand, or category and locate them on the DMart store map.",
    ),
  component: SearchPage,
});
function SearchPage() {
  const { q, c } = Route.useSearch();
  return <SearchView query={q ?? ""} category={c ?? "all"} />;
}
