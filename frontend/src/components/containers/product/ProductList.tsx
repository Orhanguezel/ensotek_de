"use client";

import React from "react";
import ContentCard from "@/components/common/ContentCard";
import { useLocale, useTranslations } from "next-intl";
import { useProducts } from "@/features/products/products.action";
import type { Product, ProductItemType } from "@/features/products/products.type";
import { resolveMediaUrl } from "@/lib/media";
import { excerpt } from "@/utils/excerpt";

import FallbackCover from "public/img/recent/slider/1.png";

type ProductListProps = {
  initialData?: Product[];
  itemType: ProductItemType;
  basePath: "/product" | "/sparepart";
};

const ProductList = ({ itemType, basePath, initialData }: ProductListProps) => {
  const t = useTranslations("ensotek.products");
  const locale = useLocale();
  const isSparePart = itemType === "sparepart";

  const { data, isLoading } = useProducts({
    item_type: itemType,
    is_active: true,
    limit: 120,
    locale,
  }, initialData ? { data: initialData, total: initialData.length, page: 1, limit: initialData.length, totalPages: 1 } : undefined);

  const items = data?.data || [];
  const fallbackSrc = FallbackCover.src;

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
        <div className="section__title-wrapper mb-50 text-center">
          <p className="mb-0">{isSparePart ? t("spareListDescription") : t("listDescription")}</p>
        </div>
        <div className="row">
          {items.map((item) => (
            <div key={item.id} className="col-lg-4 col-md-6 mb-30">
              <ContentCard
                href={`${basePath}/${item.slug}`}
                title={item.title}
                summary={excerpt(item.description, 150)}
                image={resolveMediaUrl(item.image_url || fallbackSrc)}
                imageAlt={item.alt || item.title}
                linkLabel={t("readMore")}
              />
            </div>
          ))}

          {!items.length && (
            <div className="col-12 text-center py-5">
              <p>{isSparePart ? t("spareEmpty") : t("empty")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductList;
