export interface UrlRecordDTO {
  id: string;
  slug: string;
  original_url: string;
  created_at: string;
  expires_at?: string;
  clicks: number;
}

export interface UrlRecord {
  id: string;
  slug: string;
  original_url: string;
  created_at: Date;
  expires_at?: Date;
  clicks: number;
}

export interface ShortenUrlResponse {
  short_url: string;
  slug: string;
  original_url: string;
  created_at: string;
}
