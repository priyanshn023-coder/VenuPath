import { createFileRoute } from "@tanstack/react-router";
import { AuthView } from "@/components/navigator/auth-view";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/login")({
  head: () => pageHead("Sign In", "Sign in to your DMart Navigator account."),
  component: Page,
});
function Page() {
  return <AuthView />;
}
