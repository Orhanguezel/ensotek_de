import React from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Layout from "@/components/layout/Layout";
import ProductDetail from "@/components/containers/product/ProductDetail";
import { fetchProductBySlug } from "@/i18n/server";
import { canonicalFor, languagesMap } from "@/seo/alternates";
import JsonLd from "@/seo/JsonLd";
import { graph, product } from "@/seo/jsonld";

interface Props {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchProductBySlug(slug, locale ?? "tr");
  if (!item) return {};
  return {
    title: item.meta_title || item.title,
    description: item.meta_description || item.description?.replace(/<[^>]*>/g, '').slice(0, 180) || undefined,
    alternates: {
      canonical: await canonicalFor(locale, `/product/${slug}`),
      languages: await languagesMap(`/product/${slug}`, locale),
    },
  };
}

const ProductDetailPage = async ({ params }: Props) => {
  const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchProductBySlug(slug, locale ?? "tr");
  if (!item) notFound();
  if (item.slug && item.slug !== slug) permanentRedirect(`/${locale}/product/${encodeURIComponent(item.slug)}`);

  const productLd = graph([
    product({
      name: item.title || slug,
      description: item.meta_description || item.description?.replace(/<[^>]*>/g, '').slice(0, 180) || undefined,
      brand: "Ensotek",
    }),
  ]);

  return (
    <Layout header={1} footer={1}>
      <JsonLd data={productLd} id="product-jsonld" />
      <ProductDetail initialData={item} slug={slug} itemType="product" basePath="/product" />
    </Layout>
  );
};

export default ProductDetailPage;
