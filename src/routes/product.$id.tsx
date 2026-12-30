import { createFileRoute } from "@tanstack/react-router";
import { ProductDetails } from "@/components/navigator/product-details-view";
import { pageHead } from "@/lib/page-head";
import { initialProducts } from "@/data/products";
export const Route = createFileRoute("/product/$id")({
  head: ({ params }) =>
    pageHead(
      initialProducts.find((p) => p.id === params.id)?.name ?? "Product Details",
      "View product details, demo availability, and the exact aisle and shelf location in DMart Demo Store.",
    ),
  component: ProductPage,
});
function ProductPage() {
  const { id } = Route.useParams();
  return <ProductDetails id={id} />;
}
