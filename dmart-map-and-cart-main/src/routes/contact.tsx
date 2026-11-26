import { createFileRoute } from "@tanstack/react-router";
import { ContactView } from "@/components/navigator/intro-views";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead("Contact & Help", "Find demo store help and information about DMart Navigator."),
  component: Page,
});
function Page() {
  return <ContactView />;
}
