import React from "react";
import type { Metadata } from "next";
import { ServerQueries } from "@/providers/ServerQueries";
import { settingQueries } from "@/providers/serverQueryList";
import { getTranslations } from "next-intl/server";
import { fetchPageSeo } from "@/i18n/server";
import { canonicalFor, languagesMap } from "@/seo/alternates";
import Layout from "@/components/layout/Layout";
import ContactPage from "@/components/containers/contact/ContactPage";
import { CONTACT_SETTING_KEYS } from "@/components/containers/contact/settings";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const [pageSeo, t] = await Promise.all([
    fetchPageSeo("contact", locale),
    getTranslations({ locale, namespace: "seo" }),
  ]);
  return {
    title: pageSeo?.title || t("contact_title"),
    description: pageSeo?.description || t("contact_description"),
    ...(pageSeo?.og_image ? { openGraph: { images: [pageSeo.og_image] } } : {}),
    ...(pageSeo?.no_index ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: await canonicalFor(locale, "/contact"),
      languages: await languagesMap("/contact", locale),
    },
  };
}

export default async function ContactRoutePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Layout header={1} footer={1}>
      <ServerQueries locale={locale} queries={settingQueries(locale, CONTACT_SETTING_KEYS)}>
        <ContactPage />
      </ServerQueries>
    </Layout>
  );
}
