import { nanoid } from "nanoid";
import { BaseHostname } from "@/shared/constants";
import UrlKVRepository from "@/repositories/url/url-kv.repository";
import { ShortenUrlResponse, UrlRecord, UrlRecordDTO } from "@/models/url/type";
import { UrlRepository } from "@/repositories/url";

export class UrlShortenService {
  constructor(
    private repository: UrlKVRepository,
    private hostname: string = BaseHostname
  ) {}

  private generateSlug(): string {
    return nanoid(8);
  }

  private buildShortUrl(slug: string): string {
    return `https://${this.hostname}/${slug}`;
  }

  async shorten(
    original_url: string,
    custom_slug?: string
  ): Promise<ShortenUrlResponse> {
    if (custom_slug) {
      const exists = await this.repository.slugExists(custom_slug);
      if (exists) {
        throw new Error("Custom slug is already in use");
      }
    }

    const slug = custom_slug || this.generateSlug();

    const record: UrlRecord = {
      id: nanoid(),
      slug,
      original_url,
      created_at: new Date(),
      clicks: 0,
    };

    await this.repository.create(record);

    return {
      short_url: this.buildShortUrl(slug),
      slug,
      original_url,
      created_at: record.created_at.toISOString(),
    };
  }

  async resolve(slug: string): Promise<string | null> {
    const record = await this.repository.findBySlug(slug);
    if (!record) return null;

    this.repository.incrementClicks(slug);

    return record.original_url;
  }

  async getStats(slug: string): Promise<UrlRecord | null> {
    return this.repository.findBySlug(slug);
  }
}

export function createUrlShortenService(
  repository: UrlRepository,
  hostname?: string
): UrlShortenService {
  return new UrlShortenService(repository, hostname);
}
