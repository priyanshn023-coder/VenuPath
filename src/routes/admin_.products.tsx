import { createFileRoute } from "@tanstack/react-router";
import { ProductManagement } from "@/components/navigator/admin-views";
import { AdminGuard } from "@/components/navigator/admin-guard";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/admin_/products")({
  head: () =>
    pageHead(
      "Manage Products",
      "Add, edit, delete, and assign locations for demo supermarket products.",
    ),
  component: Page,
});
function Page() {
  return (
    <AdminGuard>
      <ProductManagement />
    </AdminGuard>
  );
}
