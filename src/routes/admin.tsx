import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/navigator/admin-views";
import { AdminGuard } from "@/components/navigator/admin-guard";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/admin")({
  head: () =>
    pageHead(
      "Admin Overview",
      "Review demo store products, categories, aisles and shelf assignments.",
    ),
  component: Page,
});
function Page() {
  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );
}
