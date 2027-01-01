import { redirectToLocalizedSlug } from '@/seo/inventory';
import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { getReferenceBySlug, getReferences, parseCustomPageContent } from '@ensotek/core/services';
import { withoutBrandSuffix } from '@ensotek/core/seo-title';
import type { Reference } from '@ensotek/core/types';
import { API_BASE_URL } from '@/i18n/locale-settings';
import Layout from '@/components/layout/Layout';
import Banner from '@/components/layout/banner/Banner';
import { ReferenceGallery } from '@/components/sections/ReferenceGallery';
import { resolveMediaUrl } from '@/lib/media';
import { canonicalFor, languagesMap } from '@/seo/alternates';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const refs = await getReferences(API_BASE_URL, { is_published: true, limit: 200 }).catch(() => []);
  return refs.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const raw = await getReferenceBySlug(API_BASE_URL, slug, locale).catch(() => null);
  const ref = (raw as { data?: Reference } | null)?.data ?? (raw as Reference | null);
  if (!ref)
    return {
      title: (await getTranslations({ locale, namespace: 'references' }))('title'),
      alternates: {
        canonical: await canonicalFor(locale, `/references/${slug}`),
        languages: await languagesMap(`/references/${slug}`, locale),
      },
    };
  return {
    title: withoutBrandSuffix(ref.meta_title ?? ref.title, ['Ensotek']),
    description: [ref.title, ref.meta_description ?? ref.summary].filter(Boolean).join(' — '),
    alternates: {
      canonical: await canonicalFor(locale, `/references/${slug}`),
      languages: await languagesMap(`/references/${slug}`, locale),
    },
  };
}

export default async function ReferenceDetailPage({ params }: Props) {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  setRequestLocale(locale);

  const t = await getTranslations('references');

  const raw = await getReferenceBySlug(API_BASE_URL, slug, locale).catch(() => null);
  const ref = (raw as { data?: Reference } | null)?.data ?? (raw as Reference | null);

  if (ref?.slug !== slug) await redirectToLocalizedSlug('references', locale, slug);
  if (!ref) notFound();

  const galleryImages = (ref.gallery ?? [])
    .filter((img) => img.image_url && img.is_published)
    .sort((a, b) => a.display_order - b.display_order)
    .map((img) => ({
      src: resolveMediaUrl(img.image_url),
      alt: img.alt ?? ref.title ?? '',
      caption: img.title ?? undefined,
    }));

  const allRefs = await getReferences(API_BASE_URL, {
    locale,
    is_published: true,
    limit: 4,
    ...(ref.sub_category_id ? { sub_category_id: ref.sub_category_id } : {}),
  }).catch(() => []);
  const related = allRefs.filter((r) => r.slug !== ref.slug).slice(0, 3);

  return (
    <Layout header={1} footer={1}>
      <Banner title={ref.title} />

      <section className="technical__area pt-120 pb-120">
        <div className="container">
          <div className="row">
            <div className="col-xl-8 col-lg-8">
              <div className="technical__main-wrapper">
                {/* Back Link */}
                <div className="mb-35">
                    <Link href="/references" className="text-primary font-weight-bold">
                        <i className="fa-light fa-arrow-left-long mr-10"></i>
                        {t('backToReferences')}
                    </Link>
                </div>

                {ref.featured_image && (
                  <div className="reference-logo mb-45">
                    <Image
                      src={resolveMediaUrl(ref.featured_image)}
                      alt={ref.featured_image_alt || ref.title}
                      fill
                      sizes="360px"
                      priority
                    />
                  </div>
                )}

                <div className="technical__content">
                   {ref.summary && (
                      <h2 className="content-heading">
                         {ref.summary}
                      </h2>
                   )}

                   {ref.content && (
                     <div 
                        className="tp-postbox-details mb-50"
                        dangerouslySetInnerHTML={{ __html: parseCustomPageContent(ref.content) }} 
                     />
                   )}

                   {galleryImages.length > 0 && (
                     <div className="mt-60">
                        <h2 className="content-heading">{t('gallery')}</h2>
                        <ReferenceGallery images={galleryImages} />
                     </div>
                   )}
                </div>
              </div>
            </div>

            <div className="col-xl-4 col-lg-4">
               <div className="sideber__widget">
                  {ref.website_url && (
                    <div className="sideber__widget-item mb-40">
                       <a
                          href={ref.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border__btn w-100"
                       >
                          {t('visitWebsite')} <i className="fa-light fa-external-link ml-10"></i>
                       </a>
                    </div>
                  )}

                  <div className="sideber__widget-item mb-40">
                    <div className="sidebar__contact" style={{ background: 'var(--clr-theme-4)', borderRadius: '12px', padding: '40px' }}>
                       <h3 className="text-white mb-20">{t('ctaTitle')}</h3>
                       <p className="text-white mb-30" style={{ opacity: 0.8 }}>{t('ctaSubtitle')}</p>
                       <Link href="/contact" className="solid__btn w-100">
                          {t('ctaButton')}
                       </Link>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
         <section className="related__area pb-120">
            <div className="container">
               <div className="row">
                  <div className="col-xl-12">
                     <div className="section__title-wrapper mb-40">
                        <h2 className="section__title">{t('relatedReferences')}</h2>
                     </div>
                  </div>
               </div>
               <div className="row">
                  {related.map((r) => (
                    <div key={r.id} className="col-lg-4 col-md-6 mb-30">
                       <Link href={`/references/${r.slug}`} className="reference-card">
                          <span className="reference-card__logo">
                             {r.featured_image && (
                               <Image
                                 src={resolveMediaUrl(r.featured_image)}
                                 alt={r.featured_image_alt || r.title}
                                 fill
                                 sizes="(max-width: 768px) 100vw, 360px"
                               />
                             )}
                          </span>
                          <span className="reference-card__title">{r.title}</span>
                       </Link>
                    </div>
                  ))}
               </div>
            </div>
         </section>
      )}
    </Layout>
  );
}
