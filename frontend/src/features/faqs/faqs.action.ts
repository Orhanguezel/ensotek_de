import { useLocale } from 'next-intl';
import type { Faq } from './faqs.type';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-client';
import { faqsService } from './faqs.service';

export function useFaqs(params?: Record<string, unknown>, initialData?: Faq[]) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...queryKeys.faqs.list(params), locale],
    queryFn: () => faqsService.getAll({ ...params, locale }),
    initialData,
    staleTime: 10 * 60 * 1000,
  });
}

export function useFaqBySlug(slug: string) {
  return useQuery({
    queryKey: queryKeys.faqs.bySlug(slug),
    queryFn: () => faqsService.getBySlug(slug),
    enabled: !!slug,
  });
}
