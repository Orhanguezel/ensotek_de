import { redirectToLocalizedSlug } from '@/seo/inventory';
import { fetchProjectBySlug } from "@/i18n/server";
import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { getProjects, parseCustomPageContent } from '@ensotek/core/services';
import type { Project } from '@ensotek/core/types';
import { API_BASE_URL } from '@/i18n/locale-settings';
import Layout from '@/components/layout/Layout';
import Banner from '@/components/layout/banner/Banner';
import { ReferenceGallery } from '@/components/sections/ReferenceGallery';
import { resolveMediaUrl } from '@/lib/media';
import { completionDate } from '@/utils/completionDate';
import { projectTerm } from '@/utils/projectTerm';
import { canonicalFor, languagesMap } from '@/seo/alternates';

function parseList(value: string | null | undefined): string[] {
  try {
    const list: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(list) ? list.map(String) : [];
  } catch {
    return [];
  }
}

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const projs = await getProjects(API_BASE_URL, { is_published: true, limit: 100 }).catch(() => []);
  return projs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const raw = await fetchProjectBySlug(slug, locale);
  const proj = (raw as { data?: Project } | null)?.data ?? (raw as Project | null);
  if (!proj)
    return {
      title: (await getTranslations({ locale, namespace: 'projects' }))('title'),
      alternates: {
        canonical: await canonicalFor(locale, `/projects/${slug}`),
        languages: await languagesMap(`/projects/${slug}`, locale),
      },
    };
  return {
    title: proj.meta_title ?? proj.title,
    description: proj.meta_description ?? proj.summary ?? undefined,
    alternates: {
      canonical: await canonicalFor(locale, `/projects/${slug}`),
      languages: await languagesMap(`/projects/${slug}`, locale),
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { locale, slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  setRequestLocale(locale);

  const t = await getTranslations('projects');

  const raw = await fetchProjectBySlug(slug, locale);
  const proj = (raw as { data?: Project } | null)?.data ?? (raw as Project | null);

  if (proj?.slug !== slug) await redirectToLocalizedSlug('projects', locale, slug);
  if (!proj) notFound();

  /* Gallery from `gallery` field */
  const galleryImages = (proj.gallery ?? [])
    .filter((img) => img.image_url && img.is_active !== false)
    .sort((a, b) => a.display_order - b.display_order)
    .map((img) => ({
      src: resolveMediaUrl(img.image_url),
      alt: img.alt ?? proj.title ?? '',
      caption: img.caption ?? undefined,
    }));

  const features = parseList(proj.services).map((feature) => projectTerm(feature, locale));
  const facts = [
    { label: t('client'), value: proj.client_name },
    { label: t('location'), value: proj.location && projectTerm(proj.location, locale) },
    { label: t('completionDate'), value: completionDate(proj.complete_date, locale) },
  ].filter((fact) => fact.value);

  return (
    <Layout header={1} footer={1}>
      <Banner title={proj.title} />

      <section className="technical__area pt-110 pb-110">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <div className="mb-35">
                <Link href="/projects">
                  <i className="fa-light fa-arrow-left-long mr-10"></i>
                  {t('backToProjects')}
                </Link>
              </div>

              {proj.featured_image && (
                <div className="recent__slider-thumb mb-40">
                  <Image
                    src={resolveMediaUrl(proj.featured_image)}
                    alt={proj.featured_image_alt || proj.title || ''}
                    fill
                    sizes="(max-width: 991px) 100vw, 860px"
                    priority
                  />
                </div>
              )}

              {proj.summary && <p className="content-lead">{proj.summary}</p>}
              {proj.content && (
                <div className="tp-postbox-details mb-40" dangerouslySetInnerHTML={{ __html: parseCustomPageContent(proj.content) }} />
              )}

              {features.length > 0 && (
                <div className="mb-40">
                  <h2 className="content-heading">{t('keyFeatures')}</h2>
                  <ul className="related-resources__list">
                    {features.map((feature) => (
                      <li key={feature}>
                        <i className="fa-light fa-check mr-10"></i>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {galleryImages.length > 0 && (
                <div>
                  <h2 className="content-heading">{t('gallery')}</h2>
                  <ReferenceGallery images={galleryImages} />
                </div>
              )}
            </div>

            <div className="col-lg-4">
              <aside className="project-facts">
                <h2>{t('projectDetails')}</h2>
                {facts.length > 0 && (
                  <dl>
                    {facts.map((fact) => (
                      <div key={fact.label}>
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <Link href="/contact" className="solid__btn w-100">
                  {t('ctaButton')}
                </Link>
              </aside>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
