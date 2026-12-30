import { createFileRoute } from "@tanstack/react-router";
import { ShoppingListView } from "@/components/navigator/shopping-list-view";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/shopping-list")({
  head: () =>
    pageHead(
      "My Shopping List",
      "Save supermarket essentials, adjust quantities, mark collected products, and find your full list on the store map.",
    ),
  component: ShoppingListView,
});
