"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useServices } from "@/features/services/services.action";
import { resolveMediaUrl } from "@/lib/media";
import { excerpt } from "@/utils/excerpt";

const ServiceSection: React.FC = () => {
  const t = useTranslations("ensotek.features");
  const c = useTranslations("common");
  const { data, isLoading } = useServices({ limit: 3 });

  const services = useMemo(() => {
    const arr = Array.isArray(data) ? data : [];
    return arr.slice(0, 3);
  }, [data]);

  return (
    <section className="service__area service__bg z-index-1 pt-120 pb-90">
      <div className="container">
        <div className="row tik">
          <div className="col-12">
            <div className="section__title-wrapper text-center mb-65">
              <span className="section__subtitle">
                <span>Ensotek</span> {t("subtitle")}
              </span>
              <h2 className="section__title">{t("title")}</h2>
            </div>
          </div>
        </div>

        <div className="row tik" data-aos="fade-left" data-aos-delay="300">
          {isLoading ? (
            [1, 2, 3].map((n) => (
              <div className="col-xl-4 col-lg-6 col-md-6" key={`sk-${n}`}>
                <div className="service__item mb-30">
                  <div className="service__thumb include__bg service-two-cmn service__skeleton" />
                </div>
              </div>
            ))
          ) : services.length === 0 ? (
            <div className="col-12 text-center">
              <p>{c("no_data")}</p>
            </div>
          ) : (
            services.map((item) => (
              <div className="col-xl-4 col-lg-6 col-md-6 mb-30" key={item.id}>
                <div className="service__item h-100">
                  <div className="service__thumb include__bg service-two-cmn">
                    {(item.image_url || item.featured_image) ? (
                    <Image
                      src={resolveMediaUrl(item.image_url || item.featured_image)}
                      alt={item.image_alt || item.name}
                      width={640}
                      height={420}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
                      style={{ width: '100%', height: 'auto' }}
                    />
                    ) : (
                      <div style={{ width: '100%', height: '280px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '3rem', fontWeight: 700, color: '#94a3b8' }}>
                          {item.name?.charAt(0)?.toUpperCase() || 'S'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="service__icon transition-3">
                    <i className="fa-light fa-gears"></i>
                  </div>

                  <div className="service__content">
                    <h3>
                      <Link href={`/service/${item.slug}`} title={item.name}>{item.name}</Link>
                    </h3>
                    <p>{excerpt(item.description, 150)}</p>
                  </div>

                  <div className="service__link">
                    <Link href={`/service/${item.slug}`} aria-label={item.name} title={item.name}>
                      <i className="fa-regular fa-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default ServiceSection;
