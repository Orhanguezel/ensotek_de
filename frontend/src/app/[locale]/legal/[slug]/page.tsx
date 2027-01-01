import { redirectToLocalizedSlug } from '@/seo/inventory';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Layout from '@/components/layout/Layout';
import PageSwitch from '@/components/containers/custom-pages/PageSwitch';
import { fetchCustomPage } from '@/i18n/server';
import { canonicalFor, languagesMap } from '@/seo/alternates';

type Props = { params: Promise<{ locale: string; slug: string }> };
async function read(params: Props['params']) {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchCustomPage(slug, locale);
  if (item?.slug !== slug) await redirectToLocalizedSlug('legal', locale, slug);
  if (!item || item.module_key !== 'legal' || !item.content?.trim()) notFound();
  let body = item.content;
  try { const parsed = JSON.parse(body); if (typeof parsed.html === 'string') body = parsed.html; } catch {}
  if (!body.replace(/<[^>]*>/g, '').trim()) notFound();
  return { item, locale, slug };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { item, locale, slug } = await read(params);
  return { title: item.meta_title || item.title, description: item.meta_description || item.summary || undefined,
    robots: locale === 'de' ? { index: true, follow: true } : { index: false, follow: true },
    alternates: { canonical: await canonicalFor(locale, `/legal/${slug}`), languages: await languagesMap(`/legal/${slug}`, locale) } };
}
export default async function LegalDetailPage({ params }: Props) {
  const { item, slug } = await read(params);
  return <Layout header={1} footer={1}><PageSwitch slug={slug} initialData={item} /></Layout>;
}
