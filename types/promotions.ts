export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  promotions_count?: number;
}

export interface Region {
  id: number;
  name: string;
  slug: string;
  promotions_count?: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Promotion {
  id: number;
  title: string;
  clean_text: string;
  category: {
    id: number;
    name: string;
    slug: string;
    icon: string;
  } | null;
  region: {
    id: number;
    name: string;
    slug: string;
  } | null;
  tags: Tag[];
  discount_info: string;
  media_urls: string[];
  post_url: string;
  channel_title: string;
  is_promo: boolean;
  published_at: string;
  expires_at?: string | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PromotionFilters {
  category?: string;
  region?: string;
  search?: string;
  tag?: string;
  has_discount?: boolean;
  page?: number;
}
