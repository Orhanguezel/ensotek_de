import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Layout from "@/components/layout/Layout";
import Banner from "@/components/layout/banner/Banner";
import LibraryDetail from "@/components/containers/library/LibraryDetail";
import { getTranslations } from "next-intl/server";
import { fetchLibraryBySlug } from "@/i18n/server";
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
  const item = await fetchLibraryBySlug(slug, locale ?? "tr");
  if (!item) return {};
  return {
    title: item.meta_title || item.title || item.name,
    description: item.meta_description || item.summary || undefined,
    alternates: {
      canonical: await canonicalFor(locale, `/library/${slug}`),
      languages: await languagesMap(`/library/${slug}`, locale),
    },
  };
}

const LibraryDetailPage = async ({ params }: Props) => {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const item = await fetchLibraryBySlug(slug, locale ?? "tr");
  if (!item) notFound();
  const t = await getTranslations({ locale, namespace: "ensotek.library" });

  return (
    <Layout header={1} footer={1}>
      <Banner title={item.name || t("detailTitle")} />
      <LibraryDetail slug={slug} initialData={item} />
    </Layout>
  );
};

export default LibraryDetailPage;
