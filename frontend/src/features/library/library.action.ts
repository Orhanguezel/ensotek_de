import { useLocale } from "next-intl";
import type { LibraryItem } from "./library.types";
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-client';
import { libraryService } from './library.service';

export function useLibrary(params?: Record<string, unknown>) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...queryKeys.library.list(params), locale],
    queryFn: () => libraryService.getAll({ ...params, locale }),
    staleTime: 10 * 60 * 1000,
  });
}

export function useLibraryItem(slug: string, initialData?: LibraryItem) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...queryKeys.library.bySlug(slug), locale],
    queryFn: () => libraryService.getBySlug(slug, locale),
    enabled: !!slug,
    initialData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLibraryItemSuspense(slug: string) {
  return useSuspenseQuery({
    queryKey: queryKeys.library.bySlug(slug),
    queryFn: () => libraryService.getBySlug(slug),
  });
}

export function useLibraryImages(libraryId: string) {
  return useQuery({
    queryKey: queryKeys.library.images(libraryId),
    queryFn: () => libraryService.getImages(libraryId),
    enabled: !!libraryId,
  });
}

export function useLibraryFiles(libraryId: string) {
  return useQuery({
    queryKey: queryKeys.library.files(libraryId),
    queryFn: () => libraryService.getFiles(libraryId),
    enabled: !!libraryId,
  });
}
