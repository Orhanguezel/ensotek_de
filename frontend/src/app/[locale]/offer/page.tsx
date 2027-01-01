import React from "react";
import type { Metadata } from "next";
import { ServerQueries } from "@/providers/ServerQueries";
import { settingQueries } from "@/providers/serverQueryList";
import { getTranslations } from "next-intl/server";
import { fetchPageSeo } from "@/i18n/server";
import { canonicalFor, languagesMap } from "@/seo/alternates";
import Layout from "@/components/layout/Layout";
import OfferPage from "@/components/containers/offer/OfferPage";
import { OFFER_SETTING_KEYS } from "@/components/containers/offer/settings";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const [pageSeo, t] = await Promise.all([
    fetchPageSeo("offer", locale),
    getTranslations({ locale, namespace: "seo" }),
  ]);
  return {
    title: pageSeo?.title || t("offer_title"),
    description: pageSeo?.description || t("offer_description"),
    ...(pageSeo?.og_image ? { openGraph: { images: [pageSeo.og_image] } } : {}),
    ...(pageSeo?.no_index ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: await canonicalFor(locale, "/offer"),
      languages: await languagesMap("/offer", locale),
    },
  };
}

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string | string[]; id?: string | string[] }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const [{ locale }, { type, id }] = await Promise.all([params, searchParams]);
  const itemId = typeof id === "string" ? id : undefined;
  return (
    <Layout header={1} footer={1}>
      <ServerQueries locale={locale} queries={settingQueries(locale, OFFER_SETTING_KEYS)}>
        <OfferPage productId={type === "product" ? itemId : undefined} serviceId={type === "service" ? itemId : undefined} />
      </ServerQueries>
    </Layout>
  );
}
