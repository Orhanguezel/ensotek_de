import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getProjects } from '@ensotek/core/services';
import type { Project } from '@ensotek/core/types';
import { API_BASE_URL } from '@/i18n/locale-settings';
import Layout from '@/components/layout/Layout';
import Banner from '@/components/layout/banner/Banner';
import ContentCard from '@/components/common/ContentCard';
import { resolveMediaUrl } from '@/lib/media';
import { excerpt } from '@/utils/excerpt';
import { canonicalFor, languagesMap } from '@/seo/alternates';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'projects' });
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: {
      canonical: await canonicalFor(locale, '/projects'),
      languages: await languagesMap('/projects', locale),
    },
  };
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('projects');

  const projects: Project[] = await getProjects(API_BASE_URL, {
    locale,
    is_published: true,
    limit: 100,
  }).catch(() => []);

  return (
    <Layout header={1} footer={1}>
      <Banner title={t('title')} />

      <section className="project__area pt-110 pb-80">
        <div className="container">
          <p className="text-center mb-50">{projects.length ? t('subtitle') : t('noResults')}</p>
          <div className="row">
            {projects.map((project) => (
              <div key={project.id} className="col-lg-4 col-md-6 mb-30">
                <ContentCard
                  href={`/projects/${project.slug}`}
                  title={project.title ?? ''}
                  summary={excerpt(project.summary, 150)}
                  image={project.featured_image ? resolveMediaUrl(project.featured_image) : undefined}
                  imageAlt={project.featured_image_alt || project.title || ''}
                  linkLabel={t('viewDetails')}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta__area pt-100 pb-100 navy-bg">
        <div className="container text-center">
          <h2 className="text-white mb-20">{t('ctaTitle')}</h2>
          <p className="text-white mb-40">{t('ctaSubtitle')}</p>
          <Link href="/contact" className="solid__btn">
            {t('ctaButton')}
          </Link>
        </div>
      </section>
    </Layout>
  );
}
