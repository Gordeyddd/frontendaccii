import {
  Category,
  PaginatedResponse,
  Promotion,
  PromotionFilters,
  Region,
  Tag,
} from '@/types/promotions';

export const API_URL =
  (process.env.NEXT_PUBLIC_API_URL || 'https://accii-production.up.railway.app').replace(
    /\/+$/,
    ''
  );

const DEFAULT_HEADERS: HeadersInit = {
  'ngrok-skip-browser-warning': 'true',
  Accept: 'application/json',
};

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'GET',
    headers: DEFAULT_HEADERS,
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Ошибка сервера API (${response.status})`);
  }

  return (await response.json()) as T;
}

function unwrapList<T>(payload: T[] | PaginatedResponse<T>): T[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && Array.isArray(payload.results)) {
    return payload.results;
  }
  return [];
}

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const data = await requestJson<Category[] | PaginatedResponse<Category>>(
    '/api/v1/categories/',
    signal
  );
  return unwrapList(data);
}

export async function getRegions(signal?: AbortSignal): Promise<Region[]> {
  const data = await requestJson<Region[] | PaginatedResponse<Region>>(
    '/api/v1/regions/',
    signal
  );
  return unwrapList(data);
}

export async function getTags(signal?: AbortSignal): Promise<Tag[]> {
  const data = await requestJson<Tag[] | PaginatedResponse<Tag>>(
    '/api/v1/tags/',
    signal
  );
  return unwrapList(data);
}

export async function getPromotions(
  filters: PromotionFilters,
  signal?: AbortSignal
): Promise<PaginatedResponse<Promotion>> {
  const params = new URLSearchParams();

  if (filters.category) params.set('category', filters.category);
  if (filters.region) params.set('region', filters.region);
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.tag) params.set('tag', filters.tag);
  if (filters.has_discount) params.set('has_discount', 'true');
  params.set('page', String(filters.page ?? 1));

  const data = await requestJson<PaginatedResponse<Promotion> | Promotion[]>(
    `/api/v1/promotions/?${params.toString()}`,
    signal
  );

  if (Array.isArray(data)) {
    return {
      count: data.length,
      next: null,
      previous: null,
      results: data,
    };
  }

  return {
    count: typeof data.count === 'number' ? data.count : data.results?.length ?? 0,
    next: data.next ?? null,
    previous: data.previous ?? null,
    results: Array.isArray(data.results) ? data.results : [],
  };
}
