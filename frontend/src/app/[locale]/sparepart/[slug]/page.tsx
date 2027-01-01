import React from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Layout from "@/components/layout/Layout";
import ProductDetail from "@/components/containers/product/ProductDetail";
import { fetchProductBySlug } from "@/i18n/server";
import { ServerQueries } from "@/providers/ServerQueries";
import { productDetailQueries } from "@/providers/serverQueryList";
import { canonicalFor, languagesMap } from "@/seo/alternates";
import ProductJsonLd from "@/seo/ProductJsonLd";

interface Props {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchProductBySlug(slug, locale ?? "tr", "sparepart");
  if (!item) return {};
  return {
    title: item.meta_title || item.title,
    description: item.meta_description || item.description?.replace(/<[^>]*>/g, '').slice(0, 180) || undefined,
    alternates: {
      canonical: await canonicalFor(locale, `/sparepart/${slug}`),
      languages: await languagesMap(`/sparepart/${slug}`, locale),
    },
  };
}

const SparepartDetailPage = async ({ params }: Props) => {
  const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchProductBySlug(slug, locale ?? "tr", "sparepart");
  if (!item) notFound();
  if (item.slug && item.slug !== slug) permanentRedirect(`/${locale}/sparepart/${encodeURIComponent(item.slug)}`);

  return (
    <Layout header={1} footer={1}>
      <ProductJsonLd item={item} locale={locale} section="sparepart" />
      <ServerQueries locale={locale} queries={productDetailQueries(locale, item.id, "sparepart")}>
        <ProductDetail initialData={item} slug={slug} itemType="sparepart" basePath="/sparepart" />
      </ServerQueries>
    </Layout>
  );
};

export default SparepartDetailPage;
