import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/navigator/customer-views";
import { pageHead } from "@/lib/page-head";
import banner from "@/assets/dmart-banner.png";
export const Route = createFileRoute("/")({
  head: () => {
    const h = pageHead(
      "Your Store Companion",
      "Search supermarket products, discover exact aisle and shelf locations, and plan your shopping visit with DMart Navigator.",
    );
    return {
      ...h,
      meta: [
        ...h.meta,
        { property: "og:image", content: banner },
        { name: "twitter:image", content: banner },
      ],
    };
  },
  component: Dashboard,
});
