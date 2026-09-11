import JsonLd from "@/seo/JsonLd";
import { SITE_URL } from "@/seo/inventory";
import { resolveMediaUrl } from "@/lib/media";
import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Layout from "@/components/layout/Layout";
import PageSwitch from "@/components/containers/custom-pages/PageSwitch";
import { fetchCanonicalCustomPage as fetchCustomPage } from "@/seo/custom-page-route";
import { canonicalFor, languagesMap } from "@/seo/alternates";

interface Props {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchCustomPage(slug, locale ?? "tr", "news");
  if (!item) return {};
  return {
    title: item.meta_title || item.title,
    description: item.meta_description || item.summary || undefined,
    alternates: {
      canonical: await canonicalFor(locale, `/news/${slug}`),
      languages: await languagesMap(`/news/${slug}`, locale),
    },
  };
}

const NewsDetailPage = async ({ params }: Props) => {
  const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchCustomPage(slug, locale ?? "tr", "news");
  if (!item) notFound();
  return (
    <Layout header={1} footer={1}>
      <JsonLd id="article" data={{ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: item.title, description: item.meta_description || item.summary || undefined, inLanguage: locale, mainEntityOfPage: `${SITE_URL}/${locale}/news/${encodeURIComponent(slug)}`, publisher: { '@id': `${SITE_URL}/#org` }, ...(item.image_url ? { image: resolveMediaUrl(item.image_url) } : {}) }} />
      <PageSwitch slug={slug} initialData={item} />
    </Layout>
  );
};

export default NewsDetailPage;
