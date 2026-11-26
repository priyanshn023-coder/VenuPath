import { createFileRoute } from "@tanstack/react-router";
import { AuthView } from "@/components/navigator/auth-view";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/signup")({
  head: () =>
    pageHead(
      "Create Demo Profile",
      "Create a device-local demo shopping profile for DMart Navigator.",
    ),
  component: Page,
});
function Page() {
  return <AuthView signup />;
}
