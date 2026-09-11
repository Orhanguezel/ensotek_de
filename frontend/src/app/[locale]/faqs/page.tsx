import { fetchPublicFaqs } from "@/i18n/server";
import JsonLd from "@/seo/JsonLd";
import React from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchPageSeo } from "@/i18n/server";
import { canonicalFor, languagesMap } from '@/seo/alternates';
import Layout from '@/components/layout/Layout';
import Banner from '@/components/layout/banner/Banner';
import FaqsPageContent from '@/components/containers/faqs/FaqsPageContent';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const [pageSeo, t] = await Promise.all([
    fetchPageSeo("faqs", locale),
    getTranslations({ locale, namespace: 'seo' }),
  ]);
  return {
    title: pageSeo?.title || t('faqs_title'),
    description: pageSeo?.description || t('faqs_description'),
    ...(pageSeo?.og_image ? { openGraph: { images: [pageSeo.og_image] } } : {}),
    ...(pageSeo?.no_index ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: await canonicalFor(locale, '/faqs'),
      languages: await languagesMap('/faqs', locale),
    },
  };
}

export default async function FaqsRoutePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const titleByLocale: Record<string, string> = {
    tr: 'Sık Sorulan Sorular',
    en: 'Frequently Asked Questions',
    de: 'Häufig gestellte Fragen',
  };
  const title = titleByLocale[locale] || 'FAQs';
  const items = await fetchPublicFaqs(locale);

  return (
    <Layout header={1} footer={1}>
      <Banner title={title || 'FAQs'} />
      <JsonLd id="faqs" data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.filter(item => item.question && item.answer).map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) }} />
      <FaqsPageContent initialData={items} />
    </Layout>
  );
}
