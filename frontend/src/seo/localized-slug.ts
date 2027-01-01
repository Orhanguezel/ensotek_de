type SlugRecord = { id: string; slug: string };

/**
 * The slug this language uses for a record that was requested with another language's slug.
 * Null when the address is already right or the record has no page in this language.
 */
export function localizedSlug(
  recordsByLocale: Readonly<Record<string, readonly SlugRecord[]>>,
  locale: string,
  slug: string,
): string | null {
  const own = recordsByLocale[locale] ?? [];
  const wanted = slug.normalize('NFC');
  const matches = (record: SlugRecord) => record.slug.normalize('NFC') === wanted;
  if (own.some(matches)) return null;
  for (const [other, records] of Object.entries(recordsByLocale)) {
    if (other === locale) continue;
    const source = records.find(matches);
    const target = source && own.find(record => record.id === source.id);
    if (target) return target.slug;
  }
  return null;
}

/**
 * Adds x-default, the page for visitors whose language the site does not offer: English, else German.
 * It is fixed here on purpose; the panel's default_locale setting only drives the form and menu language.
 */
export function withDefaultLanguage(languages: Record<string, string>): Record<string, string> {
  const fallback = languages.en ?? languages.de;
  return fallback && Object.keys(languages).length > 1 ? { ...languages, 'x-default': fallback } : languages;
}
