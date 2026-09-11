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
  const item = await fetchCustomPage(slug, locale ?? "tr", "quality");
  if (!item) return {};
  return {
    title: item.meta_title || item.title,
    description: item.meta_description || item.summary || undefined,
    alternates: {
      canonical: await canonicalFor(locale, `/quality/${slug}`),
      languages: await languagesMap(`/quality/${slug}`, locale),
    },
  };
}

const QualityDetailPage = async ({ params }: Props) => {
  const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchCustomPage(slug, locale ?? "tr", "quality");
  if (!item) notFound();
  return (
    <Layout header={1} footer={1}>
      <PageSwitch slug={slug} initialData={item} />
    </Layout>
  );
};

export default QualityDetailPage;
