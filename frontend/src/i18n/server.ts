import type { Faq } from "@/features/faqs/faqs.type";
import type { LibraryItem } from "@/features/library/library.types";
import type { Service } from "@/features/services/services.type";
import type { Project, Reference } from "@ensotek/core/types";
import 'server-only';
import type { Product } from '@/features/products/products.type';
import type { CustomPage } from '@/features/custom-pages/customPages.type';

import { getRuntimeLocaleSettings, API_BASE_URL } from './locale-settings';
import { FALLBACK_LOCALE } from './locales';
import { apiFetch } from './api-fetch';
import { withoutBrandSuffix } from '@ensotek/core/seo-title';

export type JsonLike = string | number | boolean | null | JsonLike[] | { [key: string]: JsonLike };

type SettingRow = { value: JsonLike } | null;

export async function fetchActiveLocales(): Promise<string[]> {
  const { activeLocales } = await getRuntimeLocaleSettings();
  return activeLocales;
}

export async function getDefaultLocale(): Promise<string> {
  const { defaultLocale } = await getRuntimeLocaleSettings();
  return defaultLocale;
}

export async function fetchSetting(
  key: string,
  locale: string,
  options?: { revalidate?: number },
): Promise<SettingRow> {
  try {
    const url = `${API_BASE_URL}/site_settings/${encodeURIComponent(key)}?locale=${encodeURIComponent(locale)}`;
    const res = await apiFetch(url, {
      next: options?.revalidate != null ? { revalidate: options.revalidate } : undefined,
    });
    if (!res.ok) return null;
    const data = await res.json();

    // Backend may return { value: ... } directly or the full row
    const value = data?.value ?? data?.data?.value ?? null;
    if (value == null) return null;

    // Try parsing JSON strings
    if (typeof value === 'string') {
      try {
        return { value: JSON.parse(value) };
      } catch {
        return { value };
      }
    }

    return { value };
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Server-side content fetchers (for generateMetadata in pages)       */
/* ------------------------------------------------------------------ */

type ContentMeta = {
  title?: string;
  name?: string;
  slug?: string;
  meta_title?: string | null;
  meta_description?: string | null;
  summary?: string | null;
  description?: string | null;
} | null;

async function fetchContent<T = NonNullable<ContentMeta>>(path: string, locale: string): Promise<T | null> {
  const sep = path.includes('?') ? '&' : '?';
  const url = `${API_BASE_URL}/${path}${sep}locale=${encodeURIComponent(locale)}`;
  const res = await apiFetch(url, { headers: { "Accept-Language": locale, "x-locale": locale }, next: { revalidate: 300 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Content API failed (${res.status})`);
  const data = await res.json();
  const content = data?.data ?? data ?? null;
  // Site adını düzen ekler; kayıttaki marka eki başlıkta ikinci kez çıkmaz.
  return typeof content?.meta_title === 'string'
    ? { ...content, meta_title: withoutBrandSuffix(content.meta_title, ['Ensotek']) }
    : content;
}

export async function fetchCustomPage(slug: string, locale: string): Promise<CustomPage | null> {
  return fetchContent<CustomPage>(`custom_pages/by-slug/${encodeURIComponent(slug)}`, locale);
}

export async function fetchServiceBySlug(slug: string, locale: string): Promise<Service | null> {
  return fetchContent<Service>(`services/by-slug/${encodeURIComponent(slug)}`, locale);
}

export async function fetchProductBySlug(
  slug: string,
  locale: string,
  itemType: 'product' | 'sparepart' = 'product',
): Promise<Product | null> {
  return fetchContent<Product>(
    `products/by-slug/${encodeURIComponent(slug)}?item_type=${encodeURIComponent(itemType)}`,
    locale,
  );
}

export async function fetchLibraryBySlug(slug: string, locale: string): Promise<LibraryItem | null> {
  return fetchContent<LibraryItem>(`library/by-slug/${encodeURIComponent(slug)}`, locale);
}

// ── Page-level SEO from seo_pages setting ──

export type PageSeo = {
  title: string;
  description: string;
  og_image: string;
  no_index: boolean;
};

export async function fetchPageSeo(
  pageKey: string,
  locale: string,
): Promise<PageSeo | null> {
  const row = await fetchSetting('seo_pages', locale, { revalidate: 300 });
  if (!row?.value || typeof row.value !== 'object') return null;
  const pages = row.value as Record<string, unknown>;
  const entry = pages[pageKey];
  if (!entry || typeof entry !== 'object') return null;
  const e = entry as Record<string, unknown>;
  return {
    title: typeof e.title === 'string' ? e.title : '',
    description: typeof e.description === 'string' ? e.description : '',
    og_image: typeof e.og_image === 'string' ? e.og_image : '',
    no_index: e.no_index === true,
  };
}

// ── Sliders ──

export async function fetchSliders(locale?: string): Promise<Record<string, unknown>[]> {
  try {
    const url = `${API_BASE_URL}/sliders`;
    const headers: Record<string, string> = {};
    if (locale) {
      headers['x-locale'] = locale;
      headers['accept-language'] = locale;
    }
    const res = await apiFetch(url, {
      next: { revalidate: 60 },
      headers,
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
  } catch {
    return [];
  }
}

export async function fetchProjectBySlug(slug: string, locale: string): Promise<Project | null> {
  return fetchContent<Project>(`projects/by-slug/${encodeURIComponent(slug)}`, locale);
}

/** Null only when the record does not exist; an API failure throws, so search engines see a temporary error, not a 404. */
export async function fetchReferenceBySlug(slug: string, locale: string): Promise<Reference | null> {
  return fetchContent<Reference>(`references/by-slug/${encodeURIComponent(slug)}`, locale);
}

export async function fetchPublicFaqs(locale: string): Promise<Faq[]> {
  return (await fetchContent<Faq[]>("faqs?is_active=1&limit=200", locale)) || [];
}
