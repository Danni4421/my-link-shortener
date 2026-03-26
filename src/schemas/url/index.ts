import { z } from "zod/v4";

export const shortenUrlSchema = z.object({
  url: z.url("Invalid URL format"),
  custom_slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(50, "Slug must be at most 50 characters")
    .regex(
      /^[a-zA-Z0-9-_]+$/,
      "Slug can only contain letters, numbers, hyphens, and underscores"
    )
    .optional(),
});

export const getUrlSchema = z.object({
  slug: z.string().min(1, "Slug is required").max(50, "Slug is too long"),
});

export type ShortenUrlInput = z.infer<typeof shortenUrlSchema>;
export type GetUrlInput = z.infer<typeof getUrlSchema>;
