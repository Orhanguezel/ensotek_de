"use client";
import React from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-client";
import { referencesService } from "@/features/references/references.service";
import { resolveMediaUrl } from "@/lib/media";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

const LOGO_FILTER = { is_featured: true, is_published: true, limit: 24 };

const SponsorOne = () => {
  const t = useTranslations("ensotek.sponsor");

  const { data: references, isLoading } = useQuery({
    queryKey: queryKeys.references.list(LOGO_FILTER),
    queryFn: () => referencesService.getAll(LOGO_FILTER),
    staleTime: 5 * 60 * 1000,
  });

  const items = Array.isArray(references) ? references : [];
  if (!isLoading && items.length === 0) return null;

  return (
    <section className="brand__area grey-bg-2 pt-80 pb-80">
      <div className="container">
        <div className="brand__title">
          <h2>{t("title")}</h2>
          <Link href="/references" className="recent__btn">
            {t("viewAll")}
            <i className="fa-light fa-arrow-right-long"></i>
          </Link>
        </div>
        {isLoading ? (
          <div className="brand__placeholder" aria-hidden="true" />
        ) : (
          <Swiper
            spaceBetween={20}
            slidesPerView={2}
            loop={items.length > 6}
            className="brand__active"
            modules={[Autoplay]}
            autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{
              600: { slidesPerView: 3 },
              992: { slidesPerView: 4 },
              1200: { slidesPerView: 5 },
              1500: { slidesPerView: 6 },
            }}
          >
            {items.map((ref) => (
              <SwiperSlide key={ref.id}>
                <Link href={`/references/${ref.slug}`} className="brand__card" title={ref.title}>
                  {ref.featured_image ? (
                    <Image
                      src={resolveMediaUrl(ref.featured_image)}
                      alt={ref.featured_image_alt || ref.title}
                      fill
                      sizes="200px"
                    />
                  ) : (
                    <span>{ref.title}</span>
                  )}
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
};

export default SponsorOne;
