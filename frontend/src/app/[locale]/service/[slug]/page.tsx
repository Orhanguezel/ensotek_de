import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Layout from "@/components/layout/Layout";
import ServiceDetailWrapper from "./ServiceDetailWrapper";
import { fetchServiceBySlug } from "@/i18n/server";
import { redirectToLocalizedSlug } from "@/seo/inventory";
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
  const item = await fetchServiceBySlug(slug, locale ?? "tr");
  if (!item) return {};
  return {
    title: item.meta_title || item.name,
    description: item.meta_description || undefined,
    alternates: {
      canonical: await canonicalFor(locale, `/service/${slug}`),
      languages: await languagesMap(`/service/${slug}`, locale),
    },
  };
}

const ServiceDetailPage = async ({ params }: Props) => {
    const { slug: encodedSlug, locale } = await params;
  const slug = decodeURIComponent(encodedSlug);
    const item = await fetchServiceBySlug(slug, locale ?? "tr");
    if (item?.slug !== slug) await redirectToLocalizedSlug("service", locale, slug);
    if (!item) notFound();
    return (
        <Layout header={1} footer={1}>
            <ServiceDetailWrapper slug={slug} initialData={item} />
        </Layout>
    );
};

export default ServiceDetailPage;
