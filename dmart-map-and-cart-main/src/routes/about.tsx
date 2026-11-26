import { createFileRoute } from "@tanstack/react-router";
import { AboutView } from "@/components/navigator/intro-views";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About",
      "Learn about DMart Navigator, a frontend demo supermarket navigation companion.",
    ),
  component: Page,
});
function Page() {
  return <AboutView />;
}
