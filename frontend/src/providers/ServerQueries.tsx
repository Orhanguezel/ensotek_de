import 'server-only';
import type { ReactNode } from 'react';
import { dehydrate, HydrationBoundary, QueryClient, type QueryKey } from '@tanstack/react-query';
import { API_BASE_URL } from '@/i18n/locale-settings';
import { apiFetch } from '@/i18n/api-fetch';

type Row = Record<string, unknown>;
export type ServerQuery = {
  /** The exact key the client hook reads. */
  key: QueryKey;
  path: string;
  params?: Record<string, string>;
  /** Shapes the response like the client service does and drops fields the component does not show. */
  select?: (rows: Row[]) => unknown;
};

/** Keeps only the named fields, so the page does not carry whole article bodies twice. */
export const pick = (...fields: string[]) => (rows: Row[]) =>
  rows.map((row) => Object.fromEntries(fields.filter((field) => row[field] != null).map((field) => [field, row[field]])));

/**
 * Puts API lists into the server HTML for components that read them with react-query.
 * A list that cannot be read is left out; the component then loads it in the browser as before.
 */
export async function ServerQueries({ locale, queries, children }: { locale: string; queries: ServerQuery[]; children: ReactNode }) {
  const client = new QueryClient();
  await Promise.all(
    queries.map(async ({ key, path, params, select }) => {
      const response = await apiFetch(`${API_BASE_URL}${path}?${new URLSearchParams({ ...params, locale })}`, {
        headers: { 'x-locale': locale, 'accept-language': locale },
        next: { revalidate: 300 },
      }).catch(() => null);
      if (!response?.ok) return;
      const body = await response.json();
      const rows: unknown = Array.isArray(body) ? body : body?.data;
      if (Array.isArray(rows)) client.setQueryData(key, select ? select(rows as Row[]) : rows);
    }),
  );
  return <HydrationBoundary state={dehydrate(client)}>{children}</HydrationBoundary>;
}
