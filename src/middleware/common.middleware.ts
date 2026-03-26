import type { Context, Next } from "hono";

export class CommonMiddleware {
  static async error(c: Context, next: Next) {
    try {
      await next();
    } catch (error) {
      console.error("Unhandled error:", error);

      if (error instanceof Error) {
        return c.json(
          {
            error: "Internal Server Error",
            message: error.message,
          },
          500
        );
      }

      return c.json({ error: "Internal Server Error" }, 500);
    }
  }

  static async request(c: Context, next: Next) {
    const start = Date.now();

    await next();

    const duration = Date.now() - start;

    console.log(
      `${c.req.method} ${c.req.path} - ${c.res.status} (${duration}ms)`
    );
  }
}
