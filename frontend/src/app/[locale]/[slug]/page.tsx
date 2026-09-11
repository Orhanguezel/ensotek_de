import { notFound, permanentRedirect } from 'next/navigation';
import { fetchCustomPage } from '@/i18n/server';
import { getSeoRecords } from '@/seo/inventory';

/** Preserve old flat links with one permanent redirect to the actual locale-specific record. */
export default async function LegacyCustomPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug: encodedSlug } = await params;
  const item = await fetchCustomPage(decodeURIComponent(encodedSlug), locale);
  if (!item) notFound();
  const section = ['mission', 'vision', 'missionVision'].includes(item.module_key) ? 'mission-vision' : item.module_key;
  const translated = (await getSeoRecords(section, locale)).find(row => row.id === item.id);
  if (!translated) notFound();
  permanentRedirect(`/${locale}/${section}/${encodeURIComponent(translated.slug)}`);
}
