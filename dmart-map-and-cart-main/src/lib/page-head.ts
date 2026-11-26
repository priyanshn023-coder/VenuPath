export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · DMart Navigator` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · DMart Navigator` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
