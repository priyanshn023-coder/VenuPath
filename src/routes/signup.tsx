import { createFileRoute } from "@tanstack/react-router";
import { AuthView } from "@/components/navigator/auth-view";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/signup")({
  head: () => pageHead("Create Account", "Create a DMart Navigator account."),
  component: Page,
});
function Page() {
  return <AuthView signup />;
}
