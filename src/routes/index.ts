import type { Hono } from "hono";
import type { BlankSchema } from "hono/types";
import type { Bindings } from "@/types";

import urlRoutes from "./url";

export const init = (app: Hono<Bindings, BlankSchema, "/">) => {
  app.post(urlRoutes.shorten.path, urlRoutes.shorten.handler);
  app.get(urlRoutes.stats.path, urlRoutes.stats.handler);

  app.get(urlRoutes.redirect.path, urlRoutes.redirect.handler);
};
