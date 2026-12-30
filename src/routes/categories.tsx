import { createFileRoute } from "@tanstack/react-router";
import { CategoriesView } from "@/components/navigator/categories-view";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/categories")({
  head: () =>
    pageHead(
      "Product Categories",
      "Browse grocery, dairy, fresh produce, bakery, beverages, and household essentials in DMart Demo Store.",
    ),
  component: CategoriesView,
});
