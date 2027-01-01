"use client";
import type { Service } from "@/features/services/services.type";
import React from "react";
import ContentCard from "@/components/common/ContentCard";
import { useServices } from "@/features/services/services.action";
import { useTranslations } from "next-intl";
import { resolveMediaUrl } from "@/lib/media";
import { excerpt } from "@/utils/excerpt";

const ServiceList = ({ initialData }: { initialData?: Service[] }) => {
  const { data: items, isLoading } = useServices(undefined, initialData);
  const t = useTranslations("ensotek.customPage");

  if (isLoading) {
    return (
      <div className="container pt-120 pb-120 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{t("loading")}</span>
        </div>
      </div>
    );
  }

  return (
    <section className="service__list-area pt-120 pb-90">
      <div className="container">
        <div className="row">
          {(items || []).map((item) => (
            <div key={item.id} className="col-lg-4 col-md-6 mb-30">
              <ContentCard
                href={`/service/${item.slug}`}
                title={item.name}
                summary={excerpt(item.description, 150)}
                image={resolveMediaUrl(item.image_url || item.featured_image)}
                linkLabel={t("readMore")}
              />
            </div>
          ))}
          {!items?.length && (
            <div className="col-12 text-center py-5">
              <p>{t("noItems")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ServiceList;
