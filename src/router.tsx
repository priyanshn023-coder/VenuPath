import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Warm code-split route chunks when a link is hovered or focused.
    defaultPreload: "intent",
  });
};
