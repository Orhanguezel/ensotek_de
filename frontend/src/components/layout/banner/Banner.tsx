'use client';

import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import JsonLd from '@/seo/JsonLd';
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import Image from "next/image";

import One from "public/img/shape/breadcrum-1.png.png";

const Banner = ({ title }: any) => {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const tSection = useTranslations("breadcrumb");
  const [, , section, slug] = pathname.split("/");
  const parent = slug && tSection.has(section) ? { name: tSection(section), href: `/${section}` } : null;
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://ensotek.de").replace(/\/$/, "");

  return (
    <div className="breadcrumb__area">
      <JsonLd id="breadcrumb" data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: t("home"), item: `${origin}/${locale}` }, ...(parent ? [{ "@type": "ListItem", position: 2, name: parent.name, item: `${origin}/${locale}${parent.href}` }] : []), { "@type": "ListItem", position: parent ? 3 : 2, name: title, item: `${origin}${pathname}` }] }} />
      <Image
        className="breadcrumb__shape-2"
        src={One}
        alt=""
      />
      <Image
        className="breadcrumb__shape-1"
        src={One}
        alt=""
      />
      <div className="container">
        <div className="row">
          <div className="col-xl-12">
            <div className="breadcrumb__wrapper text-center">
              <div className="breadcrumb__title">
                <h1>{title}</h1>
              </div>
              <div className="breadcrumb__menu">
                <nav
                  aria-label="Breadcrumbs"
                  className="breadcrumb-trail breadcrumbs"
                >
                  <ul className="trail-items">
                    <li className="trail-item trail-begin">
                      <span>
                        <Link href="/">{t("home")}</Link>
                      </span>
                    </li>
                    {parent && (
                      <li className="trail-item">
                        <span>
                          <Link href={parent.href}>{parent.name}</Link>
                        </span>
                      </li>
                    )}
                    <li className="trail-item trail-end">
                      <span>{title}</span>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
