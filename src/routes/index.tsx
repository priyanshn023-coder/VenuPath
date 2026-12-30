import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/navigator/customer-views";
import { OG_IMAGE } from "@/components/navigator/hero-banner-image";
import { pageHead } from "@/lib/page-head";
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
        { property: "og:image", content: OG_IMAGE },
        { name: "twitter:image", content: OG_IMAGE },
      ],
    };
  },
  component: Dashboard,
});
