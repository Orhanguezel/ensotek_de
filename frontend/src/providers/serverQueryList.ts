import { queryKeys } from '@/lib/query-client';
import { LAYOUT_SETTING_KEYS } from '@/features/site-settings/siteSettings.service';
import { toProductListResponse } from '@/features/products/products.service';
import type { Product, ProductItemType } from '@/features/products/products.type';
import { excerpt } from '@/utils/excerpt';
import { pick, type ServerQuery } from './ServerQueries';

type Row = Record<string, unknown>;
const asPage = (rows: unknown[]) => ({ data: rows, meta: { total: rows.length, page: 1, limit: rows.length } });
const withExcerpt = (field: string, ...fields: string[]) => (rows: Row[]) =>
  pick(...fields, field)(rows).map((row) => ({ ...row, [field]: excerpt(typeof row[field] === 'string' ? row[field] : '', 260) }));
const settingRows = pick('key', 'value');

/** Header and footer of every page. Keys match Header.tsx and Footer.tsx. */
export const layoutQueries = (locale: string): ServerQuery[] => [
  {
    key: queryKeys.menuItems.list(),
    path: '/menu_items',
    select: pick('id', 'title', 'url', 'href', 'section_id', 'parent_id', 'order_num'),
  },
  { key: queryKeys.footerSections.list(), path: '/footer_sections', select: pick('id', 'title', 'slug', 'is_active', 'display_order') },
  { key: queryKeys.siteSettings.layout(locale), path: '/site_settings', params: { key_in: LAYOUT_SETTING_KEYS }, select: settingRows },
  {
    key: queryKeys.customPages.list({ module_key: 'legal', is_published: true, limit: 20 }),
    path: '/custom_pages',
    params: { module_key: 'legal', is_published: 'true', limit: '20' },
    select: (rows) => asPage(pick('id', 'slug', 'title', 'order_num', 'display_order')(rows)),
  },
];

const pageTeasers = (module_key: string, limit: number, locale: string): ServerQuery => ({
  key: [...queryKeys.customPages.list({ module_key, limit, is_published: true }), locale],
  path: '/custom_pages',
  params: { module_key, limit: String(limit), is_published: 'true' },
  select: (rows) => asPage(withExcerpt('summary', 'id', 'slug', 'title', 'featured_image', 'image_url', 'featured_image_alt', 'created_at')(rows)),
});

const libraryRows = withExcerpt('description', 'id', 'slug', 'name', 'featured_image', 'image_url');

/** Teaser sections of the home page. */
export const homeQueries = (locale: string): ServerQuery[] => [
  {
    key: [...queryKeys.services.list({ limit: 3 }), locale],
    path: '/services',
    params: { limit: '3' },
    select: withExcerpt('description', 'id', 'slug', 'name', 'featured_image', 'image_url', 'image_alt'),
  },
  { key: [...queryKeys.library.list({ page: 1, limit: 2 }), locale], path: '/library', params: { page: '1', limit: '2' }, select: libraryRows },
  pageTeasers('news', 2, locale),
  pageTeasers('blog', 3, locale),
  {
    key: queryKeys.products.list({ is_featured: true }),
    path: '/products',
    params: { is_featured: 'true', limit: '10' },
    select: pick('id', 'slug', 'title', 'image_url', 'alt'),
  },
];

export const libraryListQueries = (locale: string): ServerQuery[] => [
  { key: [...queryKeys.library.list({ page: 1, limit: 200 }), locale], path: '/library', params: { page: '1', limit: '200' }, select: libraryRows },
];

export const libraryDetailQueries = (locale: string): ServerQuery[] => [
  {
    key: [...queryKeys.library.list({ limit: 20 }), locale],
    path: '/library',
    params: { limit: '20' },
    select: pick('id', 'slug', 'name', 'featured_image', 'image_url'),
  },
];

/** Data table and sibling products of a product page. */
export const productDetailQueries = (locale: string, productId: string, item_type: ProductItemType): ServerQuery[] => [
  {
    key: queryKeys.products.list({ item_type, is_active: true, limit: 8, locale }),
    path: '/products',
    params: { item_type, is_active: 'true', limit: '8' },
    select: (rows) => toProductListResponse(pick('id', 'slug', 'title')(rows) as unknown as Product[]),
  },
  {
    key: [...queryKeys.products.specs(productId), locale],
    path: '/product_specs',
    params: { product_id: productId },
    select: pick('id', 'name', 'value'),
  },
];

/** Settings a page shows itself; the key list is part of the query key. */
export const settingQueries = (locale: string, keys: string): ServerQuery[] => [
  { key: queryKeys.siteSettings.keys(keys, locale), path: '/site_settings', params: { key_in: keys }, select: settingRows },
];
