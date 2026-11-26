import { createFileRoute } from "@tanstack/react-router";
import { AuthView } from "@/components/navigator/auth-view";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/login")({
  head: () => pageHead("Demo Login", "Enter DMart Demo Store with a frontend-only demo profile."),
  component: Page,
});
function Page() {
  return <AuthView />;
}
