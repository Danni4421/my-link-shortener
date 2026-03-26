import { Url } from "@/models/url";
import { UrlRecord, UrlRecordDTO } from "@/models/url/type";

export default class UrlKVRepository {
  constructor(private kv: KVNamespace) {}

  async findBySlug(slug: string): Promise<UrlRecord | null> {
    const stored = await this.kv.get<UrlRecordDTO>(`url:${slug}`, "json");
    return stored ? Url.fromDTO(stored).toRecord() : null;
  }

  async findByOriginalUrl(originalUrl: string): Promise<UrlRecord | null> {
    const slug = await this.kv.get(`reverse:${this.hashUrl(originalUrl)}`);
    if (!slug) return null;

    return this.findBySlug(slug);
  }

  async slugExists(slug: string): Promise<boolean> {
    const record = await this.kv.get(`url:${slug}`);
    return record !== null;
  }

  async create(record: UrlRecord): Promise<UrlRecord> {
    const url = new Url({
      id: record.id,
      slug: record.slug,
      original_url: record.original_url,
      created_at: record.created_at.toISOString(),
      expires_at: record.expires_at?.toISOString(),
      clicks: record.clicks,
    });
    const stored = url.toJson();

    const expirationTtl = record.expires_at
      ? Math.floor((record.expires_at.getTime() - Date.now()) / 1000)
      : undefined;

    await this.kv.put(`url:${record.slug}`, JSON.stringify(stored), {
      expirationTtl:
        expirationTtl && expirationTtl > 0 ? expirationTtl : undefined,
    });

    await this.kv.put(
      `reverse:${this.hashUrl(record.original_url)}`,
      record.slug,
      {
        expirationTtl:
          expirationTtl && expirationTtl > 0 ? expirationTtl : undefined,
      }
    );

    return record;
  }

  async update(
    slug: string,
    updates: Partial<UrlRecord>
  ): Promise<UrlRecord | null> {
    const existing = await this.findBySlug(slug);
    if (!existing) return null;

    const updated: UrlRecord = { ...existing, ...updates };
    const url = new Url({
      id: updated.id,
      slug: updated.slug,
      original_url: updated.original_url,
      created_at: updated.created_at.toISOString(),
      expires_at: updated.expires_at?.toISOString(),
      clicks: updated.clicks,
    });
    const stored = url.toJson();

    await this.kv.put(`url:${slug}`, JSON.stringify(stored));

    return updated;
  }

  async incrementClicks(slug: string): Promise<void> {
    const record = await this.findBySlug(slug);
    if (record) {
      record.clicks += 1;
      const url = new Url({
        id: record.id,
        slug: record.slug,
        original_url: record.original_url,
        created_at: record.created_at.toISOString(),
        expires_at: record.expires_at?.toISOString(),
        clicks: record.clicks,
      });
      const stored = url.toJson();
      await this.kv.put(`url:${slug}`, JSON.stringify(stored));
    }
  }

  async delete(slug: string): Promise<boolean> {
    const record = await this.findBySlug(slug);
    if (!record) return false;

    await this.kv.delete(`url:${slug}`);
    await this.kv.delete(`reverse:${this.hashUrl(record.original_url)}`);

    return true;
  }

  private hashUrl(url: string): string {
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
      const char = url.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }
}

export function createUrlKVRepository(kv: KVNamespace): UrlKVRepository {
  return new UrlKVRepository(kv);
}
