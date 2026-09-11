import { useLocale } from "next-intl";
import type { Service } from "./services.type";
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-client';
import { servicesService } from './services.service';

export function useServices(params?: Record<string, unknown>, initialData?: Service[], options?: { enabled?: boolean }) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...queryKeys.services.list(params), locale],
    queryFn: () => servicesService.getAll({ ...params, locale }),
    initialData,
    enabled: options?.enabled ?? true,
    staleTime: 10 * 60 * 1000,
  });
}

export function useServiceBySlug(slug: string, initialData?: Service) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...queryKeys.services.bySlug(slug), locale],
    queryFn: () => servicesService.getBySlug(slug, locale),
    enabled: !!slug,
    initialData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useServiceBySlugSuspense(slug: string) {
  return useSuspenseQuery({
    queryKey: queryKeys.services.bySlug(slug),
    queryFn: () => servicesService.getBySlug(slug),
  });
}

export function useServiceImages(serviceId: string) {
  return useQuery({
    queryKey: queryKeys.services.images(serviceId),
    queryFn: () => servicesService.getImages(serviceId),
    enabled: !!serviceId,
  });
}
