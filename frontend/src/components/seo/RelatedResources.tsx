import Link from 'next/link';
import { getSeoRecords, type SeoRecord } from '@/seo/inventory';

const copy = {
  de: { title: 'Kühltechnik für Ihr Projekt', product: 'Kühltürme', solutions: 'Anwendungen', blog: 'Technische Informationen', company: 'Unternehmen und Qualität', team: 'Unser Team', faqs: 'Häufige Fragen' },
  en: { title: 'Cooling technology for your project', product: 'Cooling towers', solutions: 'Applications', blog: 'Technical information', company: 'Company and quality', team: 'Our team', faqs: 'Frequently asked questions' },
  tr: { title: 'Projeniz için soğutma teknolojileri', product: 'Soğutma kuleleri', solutions: 'Uygulamalar', blog: 'Teknik bilgiler', company: 'Kurumsal ve kalite', team: 'Ekibimiz', faqs: 'Sık sorulan sorular' },
};
export default async function RelatedResources({ locale }: { locale: string }) {
  const t = copy[locale as keyof typeof copy] || copy.en;
  const sections = ['product', 'solutions', 'blog', 'about', 'mission-vision', 'quality'];
  const data = await Promise.all(sections.map(async section => ({ section, rows: await getSeoRecords(section, locale) })));
  const groups = [
    ...data.slice(0, 3).map(group => ({ label: t[group.section as 'product' | 'solutions' | 'blog'], links: group.rows.slice(0, 4).map(row => ({ section: group.section, row })) })),
    { label: t.company, links: data.slice(3).flatMap(group => group.rows.slice(0, 2).map(row => ({ section: group.section, row }))) },
  ];
  return <section className="container py-5" aria-label={t.title}>
    <h2 className="mb-4">{t.title}</h2>
    <div className="row">
      {groups.map(group => <div className="col-md-6 col-xl-3 mb-4" key={group.label}>
        <h3 style={{ fontSize: 20 }}>{group.label}</h3>
        <ul className="list-unstyled">
          {group.links.map(({ section, row }) => {
            const item = row as SeoRecord & { title?: string; name?: string };
            return <li key={`${section}/${row.id}`} className="mb-2"><Link href={`/${locale}/${section}/${encodeURIComponent(row.slug)}`}>{item.title || item.name || row.slug}</Link></li>;
          })}
          {group.label === t.company && <><li><Link href={`/${locale}/team`}>{t.team}</Link></li><li><Link href={`/${locale}/faqs`}>{t.faqs}</Link></li></>}
        </ul>
      </div>)}
    </div>
  </section>;
}
