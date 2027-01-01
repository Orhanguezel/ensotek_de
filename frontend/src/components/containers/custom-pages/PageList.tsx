"use client";
import React from "react";
import ContentCard from "@/components/common/ContentCard";
import { useCustomPages } from "@/features/custom-pages/customPages.action";
import type { CustomPage } from "@/features/custom-pages/customPages.type";
import { useTranslations } from "next-intl";
import { resolveMediaUrl } from "@/lib/media";

interface PageListProps {
  initialData?: CustomPage[];
  moduleKey: string;
  basePath?: string;
}

const PageList = ({ moduleKey, basePath, initialData }: PageListProps) => {
  const t = useTranslations("ensotek.customPage");
  const { data, isLoading } = useCustomPages({ module_key: moduleKey, is_published: true }, initialData ? { data: initialData, meta: { total: initialData.length, page: 1, limit: initialData.length } } : undefined);
  const listPath = basePath || `/${moduleKey}`;

  if (isLoading) {
    return (
      <div className="container pt-120 pb-120 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{t("loading")}</span>
        </div>
      </div>
    );
  }

  const items = data?.data || [];

  return (
    <section className="blog__list-area pt-120 pb-90">
      <div className="container">
        <div className="row">
          {items.map((item: CustomPage) => (
            <div key={item.id} className="col-lg-4 col-md-6 mb-30">
              <ContentCard
                href={`${listPath}/${encodeURIComponent(item.slug)}`}
                title={item.title}
                summary={item.summary || ""}
                image={resolveMediaUrl(item.featured_image || item.image_url)}
                imageAlt={item.featured_image_alt || item.title}
                linkLabel={t("readMore")}
              />
            </div>
          ))}
          {items.length === 0 && (
            <div className="col-12 text-center py-5">
              <p>{t("noItems")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PageList;
