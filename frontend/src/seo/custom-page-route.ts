import 'server-only';
import { notFound,permanentRedirect } from 'next/navigation';
import { fetchCustomPage } from '@/i18n/server';
import { getSeoRecords, redirectToLocalizedSlug } from './inventory';

/** A published record has one module/locale URL, including legacy links under /about. */
export async function fetchCanonicalCustomPage(slug: string, locale: string, requestedSection: string) {
  const item = await fetchCustomPage(slug, locale);
  if (!item) {
    await redirectToLocalizedSlug(requestedSection, locale, slug);
    return null;
  }
  const section = ['mission','vision','missionVision'].includes(item.module_key) ? 'mission-vision' : item.module_key;
  const translated = (await getSeoRecords(section, locale)).find(row => row.id === item.id);
  if (!translated) notFound();
  if (section !== requestedSection || translated.slug !== slug) permanentRedirect(`/${locale}/${section}/${encodeURIComponent(translated.slug)}`);
  return item;
}
