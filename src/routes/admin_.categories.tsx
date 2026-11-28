import { createFileRoute } from "@tanstack/react-router";
import { CategoryManagement } from "@/components/navigator/admin-views";
import { AdminGuard } from "@/components/navigator/admin-guard";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/admin_/categories")({
  head: () =>
    pageHead("Manage Categories", "Organize demo store categories and default aisle assignments."),
  component: Page,
});
function Page() {
  return (
    <AdminGuard>
      <CategoryManagement />
    </AdminGuard>
  );
}
