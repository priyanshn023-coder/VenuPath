import { createFileRoute } from "@tanstack/react-router";
import { MapView } from "@/components/navigator/customer-views";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/map")({
  validateSearch: (s: Record<string, unknown>): { product?: string; all?: boolean } => ({
    ...(typeof s["product"] === "string" ? { product: s["product"] } : {}),
    ...(s["all"] === true || s["all"] === "true" ? { all: true } : {}),
  }),
  head: () =>
    pageHead(
      "Interactive Store Map",
      "Explore a 12-aisle supermarket floor plan and suggested walking routes to your products and shopping list.",
    ),
  component: MapPage,
});
function MapPage() {
  const { product, all } = Route.useSearch();
  return <MapView product={product ?? ""} all={all ?? false} />;
}
