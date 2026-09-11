"use client";
import React from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useCustomPages } from "@/features/custom-pages/customPages.action";
import type { CustomPage } from "@/features/custom-pages/customPages.type";
import { useTranslations } from "next-intl";
import { resolveMediaUrl } from "@/lib/media";

interface PageListProps {
  initialData?: CustomPage[];
  moduleKey: string;
  title: string;
  basePath?: string;
}

const PageList = ({ moduleKey, title, basePath, initialData }: PageListProps) => {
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
        <div className="section__title-wrapper mb-60 text-center">
          <h2 className="section__title-3">{title}</h2>
        </div>
        <div className="row">
          {items.map((item: CustomPage) => {
            const imgSrc = item.featured_image || item.image_url;
            return (
            <div key={item.id} className="col-xl-4 col-lg-4 col-md-6">
              <div className="blog__item-3 mb-30 p-relative fix" style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
                <div className="blog__thumb-3 w-img">
                  <Link href={`${listPath}/${encodeURIComponent(item.slug)}`}>
                    {imgSrc ? (
                    <Image
                      src={resolveMediaUrl(imgSrc)}
                      alt={item.title}
                      width={400}
                      height={250}
                      style={{ objectFit: 'cover', height: '250px' }}
                    />
                    ) : (
                      <div style={{ width: '100%', height: '250px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '3rem', fontWeight: 700, color: '#94a3b8' }}>
                          {item.title?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                      </div>
                    )}
                  </Link>
                </div>
                <div className="blog__content-3 p-4 bg-white">
                  {!["about", "quality", "mission", "vision", "missionVision", "services", "blog", "news", "solutions", "team"].includes(moduleKey) && (
                    <div className="blog__meta-3 mb-10">
                      <span className="text-muted" style={{ fontSize: '13px' }}>
                        <i className="fal fa-calendar-alt mr-5"></i>
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  <h3 className="blog__title-3" style={{ fontSize: '20px', lineHeight: '1.4', marginBottom: '15px' }}>
                    <Link href={`${listPath}/${encodeURIComponent(item.slug)}`}>{item.title}</Link>
                  </h3>
                  <p className="text-muted" style={{ fontSize: '14px', marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {item.summary || (item.content ? t("summaryFallback") : "")}
                  </p>
                  <Link href={`${listPath}/${encodeURIComponent(item.slug)}`} className="read-more-btn" style={{ color: '#0056b3', fontWeight: '600' }}>
                    {t("readMore")} <i className="fal fa-arrow-right ml-5"></i>
                  </Link>
                </div>
              </div>
            </div>
            );
          })}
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
