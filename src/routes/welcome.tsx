import { createFileRoute } from "@tanstack/react-router";
import { WelcomeView } from "@/components/navigator/intro-views";
import { OG_IMAGE } from "@/components/navigator/hero-banner-image";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/welcome")({
  head: () => {
    const h = pageHead(
      "Welcome",
      "DMart Navigator helps you find everything inside your store, faster.",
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
  component: Page,
});
function Page() {
  return <WelcomeView />;
}
