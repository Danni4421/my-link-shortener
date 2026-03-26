import type { UrlRecord, UrlRecordDTO } from "./type";

// prettier-ignore
export class Url {

    protected id: string;
    protected slug: string;
    protected original_url: string;
    protected created_at: string | Date;
    protected expires_at?: string | Date;
    protected clicks: number;

    constructor(data: UrlRecordDTO) {
        this.id = data.id;
        this.slug = data.slug;
        this.original_url = data.original_url;
        this.created_at = data.created_at;
        this.expires_at = data.expires_at;
        this.clicks = data.clicks;
    }

    toJson(): UrlRecordDTO {
        return {
            id: this.id,
            slug: this.slug,
            original_url: this.original_url,
            created_at: typeof this.created_at === "string" ? this.created_at : this.created_at.toISOString(),
            expires_at: this.expires_at
                ? typeof this.expires_at === "string"
                    ? this.expires_at
                    : this.expires_at.toISOString()
                : undefined,
            clicks: this.clicks,
        };
    }

    toRecord(): UrlRecord {
        return {
            id: this.id,
            slug: this.slug,
            original_url: this.original_url,
            created_at: typeof this.created_at === "string" ? new Date(this.created_at) : this.created_at,
            expires_at: this.expires_at
                ? typeof this.expires_at === "string"
                    ? new Date(this.expires_at)
                    : this.expires_at
                : undefined,
            clicks: this.clicks,
        };
    }

    static fromDTO(data: UrlRecordDTO): Url {
        return new Url(data);
    }

}
