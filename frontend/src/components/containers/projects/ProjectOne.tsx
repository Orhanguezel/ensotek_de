"use client";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-client";
import { productsService } from "@/features/products/products.service";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import { resolveMediaUrl } from "@/lib/media";


const ProjectOne = () => {
  const t = useTranslations("ensotek.productsShowcase");
  const c = useTranslations("common");

  const { data: products, isLoading } = useQuery({
    queryKey: queryKeys.products.list({ is_featured: true }),
    queryFn: () => productsService.getFeatured(),
    staleTime: 5 * 60 * 1000,
  });

  const items = Array.isArray(products) ? products : [];
  if (!isLoading && items.length === 0) return null;

  return (
    <div className="recent__area pt-110 pb-110">
      <div className="container">
        <div className="recent__intro__inner mb-60">
          <div className="row align-items-end">
            <div className="col-xl-6 col-lg-6">
              <div className="recent__intro">
                <div className="section__title-wrapper">
                  <h2 className="section__title-3 mb-15">
                    {t("title")}
                  </h2>
                  <p>
                    {t("description")}
                  </p>
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6">
                <div className="recent__right">
                  <div className="recent__view-btn">
                    <Link className="recent__btn" href="/product">
                    {t("viewAll")}<span> {t("productsLabel")}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="30.5"
                      height="11"
                      viewBox="0 0 30.5 11"
                    >
                      <g
                        id="Group_14479"
                        data-name="Group 14479"
                        transform="translate(-1167.5 -1688)"
                      >
                        <line
                          id="Line_48"
                          data-name="Line 48"
                          x2="23"
                          transform="translate(1167.5 1693.5)"
                          fill="none"
                          stroke="#3249b3"
                          strokeWidth="1"
                        />
                        <path
                          id="Polygon_2"
                          data-name="Polygon 2"
                          d="M5.5,0,11,9H0Z"
                          transform="translate(1198 1688) rotate(90)"
                          fill="#3249b3"
                        />
                      </g>
                    </svg>
                  </Link>
                </div>
                <div className="recent-navigation">
                  <button className="recent__button-prev" type="button" aria-label={c("previous")}>
                    <ChevronLeft size={20} />
                  </button>
                  <button className="recent__button-next" type="button" aria-label={c("next")}>
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div data-aos="fade-up" data-aos-delay="300">
          {isLoading ? (
            <div className="recent__slider-placeholder" aria-hidden="true" />
          ) : (
            <Swiper
              slidesPerView={1}
              spaceBetween={30}
              loop={items.length > 3}
              modules={[Autoplay, Navigation]}
              autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }}
              navigation={{
                nextEl: ".recent__button-next",
                prevEl: ".recent__button-prev",
              }}
              className="recent__slider-active"
              breakpoints={{
                768: { slidesPerView: 2 },
                992: { slidesPerView: 3 },
              }}
            >
              {items.map((product) => (
                <SwiperSlide key={product.id}>
                  <Link href={`/product/${product.slug}`} className="recent__slider-card">
                    <div className="recent__slider-thumb">
                      {product.image_url ? (
                        <Image
                          src={resolveMediaUrl(product.image_url)}
                          alt={product.alt || product.title}
                          fill
                          sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px"
                        />
                      ) : null}
                    </div>
                    <h3>{product.title}</h3>
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectOne;
