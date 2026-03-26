import urlHandler from "@/handlers/url";

export const urlRoutes = {
  shorten: {
    path: "/api/shorten",
    method: "POST" as const,
    handler: urlHandler.shorten,
    description: "Shorten a URL",
  },

  redirect: {
    path: "/:slug",
    method: "GET" as const,
    handler: urlHandler.redirect,
    description: "Redirect to original URL",
  },

  stats: {
    path: "/api/stats/:slug",
    method: "GET" as const,
    handler: urlHandler.stats,
    description: "Get URL statistics",
  },
};

export default urlRoutes;
