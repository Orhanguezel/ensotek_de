import { getSeoRecords } from "@/seo/inventory";
import type { CustomPage } from "@/features/custom-pages/customPages.type";
import React from "react";
import type { Metadata } from "next";
import Layout from "@/components/layout/Layout";
import PageList from "@/components/containers/custom-pages/PageList";
import Banner from "@/components/layout/banner/Banner";
import { getTranslations } from "next-intl/server";
import { fetchPageSeo } from "@/i18n/server";
import { canonicalFor, languagesMap } from "@/seo/alternates";

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const [pageSeo, t] = await Promise.all([
    fetchPageSeo("solutions", locale),
    getTranslations({ locale, namespace: "seo" }),
  ]);
  return {
    title: pageSeo?.title || t("solutions_title"),
    description: pageSeo?.description || t("solutions_description"),
    ...(pageSeo?.og_image ? { openGraph: { images: [pageSeo.og_image] } } : {}),
    ...(pageSeo?.no_index ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: await canonicalFor(locale, "/solutions"),
      languages: await languagesMap("/solutions", locale),
    },
  };
}

const SolutionsListPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ensotek.solutions" });

  return (
    <Layout header={1} footer={1}>
      <Banner title={t("title")} />
      <PageList initialData={await getSeoRecords("solutions", locale) as CustomPage[]} moduleKey="solutions" title={t("title")} />
    </Layout>
  );
};

export default SolutionsListPage;
