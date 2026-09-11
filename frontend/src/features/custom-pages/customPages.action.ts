import type { CustomPage, CustomPageListResponse } from './customPages.type';
import { useLocale } from 'next-intl';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-client';
import { customPagesService } from './customPages.service';

export function useCustomPages(params?: Record<string, unknown>, initialData?: CustomPageListResponse) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...queryKeys.customPages.list(params), locale],
    queryFn: () => customPagesService.getAll({ ...params, locale }),
    initialData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCustomPageBySlug(slug: string, initialData?: CustomPage) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...queryKeys.customPages.bySlug(slug), locale],
    queryFn: () => customPagesService.getBySlug(slug, { params: { locale } }),
    initialData,
    enabled: !!slug,
    staleTime: initialData ? 5 * 60 * 1000 : 0,
  });
}

export function useCustomPageBySlugSuspense(slug: string) {
  return useSuspenseQuery({
    queryKey: queryKeys.customPages.bySlug(slug),
    queryFn: () => customPagesService.getBySlug(slug),
  });
}
