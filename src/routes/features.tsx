import { createFileRoute } from "@tanstack/react-router";
import { FeaturesView } from "@/components/navigator/intro-views";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/features")({
  head: () =>
    pageHead(
      "Features & Store Guide",
      "Discover product search, shelf locations, shopping lists and suggested walking routes.",
    ),
  component: Page,
});
function Page() {
  return <FeaturesView />;
}
