import { createFileRoute } from "@tanstack/react-router";
import { WelcomeView } from "@/components/navigator/intro-views";
import { pageHead } from "@/lib/page-head";
import banner from "@/assets/dmart-banner.png";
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
        { property: "og:image", content: banner },
        { name: "twitter:image", content: banner },
      ],
    };
  },
  component: Page,
});
function Page() {
  return <WelcomeView />;
}
