import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/navigator/map-first-dashboard";
import { pageHead } from "@/lib/page-head";
import banner from "@/assets/dmart-banner.png";
export const Route = createFileRoute("/")({
  head: () => {
    const h = pageHead(
      "DMart Indoor Navigator",
      "Navigate your DMart store with an interactive indoor map, precise aisle and shelf locations, and suggested walking routes.",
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
