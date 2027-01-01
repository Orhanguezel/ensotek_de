import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Layout from "@/components/layout/Layout";
import Banner from "@/components/layout/banner/Banner";
import LibraryDetail from "@/components/containers/library/LibraryDetail";
import { ServerQueries } from "@/providers/ServerQueries";
import { libraryDetailQueries } from "@/providers/serverQueryList";
import { getTranslations } from "next-intl/server";
import { fetchLibraryBySlug } from "@/i18n/server";
import { redirectToLocalizedSlug, SITE_URL } from "@/seo/inventory";
import JsonLd from "@/seo/JsonLd";
import { resolveMediaUrl } from "@/lib/media";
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
  if (item?.slug !== slug) await redirectToLocalizedSlug("library", locale, slug);
  if (!item) notFound();
  const t = await getTranslations({ locale, namespace: "ensotek.library" });

  return (
    <Layout header={1} footer={1}>
      <JsonLd id="article" data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: item.name,
        description: item.meta_description || undefined,
        inLanguage: locale,
        datePublished: item.published_at || item.created_at,
        dateModified: item.updated_at,
        mainEntityOfPage: `${SITE_URL}/${locale}/library/${encodeURIComponent(slug)}`,
        author: { "@id": `${SITE_URL}/#org` },
        publisher: { "@id": `${SITE_URL}/#org` },
        ...(item.featured_image || item.image_url ? { image: new URL(resolveMediaUrl(item.featured_image || item.image_url), SITE_URL).href } : {}),
      }} />
      <Banner title={item.name || t("detailTitle")} />
      <ServerQueries locale={locale} queries={libraryDetailQueries(locale)}>
        <LibraryDetail slug={slug} initialData={item} />
      </ServerQueries>
    </Layout>
  );
};

export default LibraryDetailPage;
