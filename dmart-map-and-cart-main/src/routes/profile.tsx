import { createFileRoute } from "@tanstack/react-router";
import { ProfileView } from "@/components/navigator/auth-view";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("My Profile", "View and update your DMart Navigator account profile."),
  component: ProfileView,
});
