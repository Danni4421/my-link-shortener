import type { Context } from "hono";
import { shortenUrlSchema, getUrlSchema } from "@/schemas/url";
import { createUrlShortenService } from "@/services/url";
import { createUrlKVRepository, UrlRepository } from "@/repositories/url";

const getRepository = (c: Context) => {
  const kv = c.env?.MY_SHORTENER_APP as KVNamespace | undefined;

  if (kv) {
    return createUrlKVRepository(kv);
  }

  return undefined;
};

export class UrlHandler {
  shorten = async (c: Context) => {
    try {
      const body = await c.req.json();

      const result = shortenUrlSchema.safeParse(body);
      if (!result.success) {
        return c.json(
          {
            error: "Validation failed",
            details: result.error.issues,
          },
          400
        );
      }

      const { url, custom_slug } = result.data;

      const repository = getRepository(c);

      if (!repository)
        return c.json({ error: "Repository not available" }, 500);

      const service = createUrlShortenService(repository);

      const response = await service.shorten(url, custom_slug);

      return c.json(response, 201);
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 400);
      }
      return c.json({ error: "Internal server error" }, 500);
    }
  };

  redirect = async (c: Context) => {
    try {
      const slug = c.req.param("slug");

      const result = getUrlSchema.safeParse({ slug });
      if (!result.success) {
        return c.json(
          {
            error: "Invalid slug",
            details: result.error.issues,
          },
          400
        );
      }

      const repository = getRepository(c);

      if (!repository)
        return c.json({ error: "Repository not available" }, 500);

      const service = createUrlShortenService(repository);

      const originalUrl = await service.resolve(slug);

      if (!originalUrl) {
        return c.json({ error: "Short URL not found" }, 404);
      }

      return c.redirect(originalUrl, 302);
    } catch (error) {
      return c.json({ error: "Internal server error" }, 500);
    }
  };

  stats = async (c: Context) => {
    try {
      const slug = c.req.param("slug");

      const result = getUrlSchema.safeParse({ slug });
      if (!result.success) {
        return c.json(
          {
            error: "Invalid slug",
            details: result.error.issues,
          },
          400
        );
      }

      const repository = getRepository(c);

      if (!repository)
        return c.json({ error: "Repository not available" }, 500);

      const service = createUrlShortenService(repository);

      const stats = await service.getStats(slug);

      if (!stats) {
        return c.json({ error: "Short URL not found" }, 404);
      }

      return c.json({
        slug: stats.slug,
        original_url: stats.original_url,
        clicks: stats.clicks,
        created_at: stats.created_at.toISOString(),
      });
    } catch (error) {
      return c.json({ error: "Internal server error" }, 500);
    }
  };
}

export default new UrlHandler();
