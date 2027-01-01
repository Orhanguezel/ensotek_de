import { expect, test } from 'bun:test';
import { createRequire } from 'node:module';
import { localizedSlug, withDefaultLanguage } from '../src/seo/localized-slug';
import { projectTerm } from '../src/utils/projectTerm';

const records = {
  de: [{ id: '1', slug: 'funktionsprinzip' }, { id: '2', slug: 'nur-deutsch' }, { id: '3', slug: 'gleich' }],
  en: [{ id: '1', slug: 'working-principle' }, { id: '3', slug: 'gleich' }],
};

test("another language's slug leads to this language's own address", () => {
  expect(localizedSlug(records, 'en', 'funktionsprinzip')).toBe('working-principle');
  expect(localizedSlug(records, 'de', 'working-principle')).toBe('funktionsprinzip');
  expect(localizedSlug(records, 'en', 'working-principle')).toBeNull();
  expect(localizedSlug(records, 'en', 'nur-deutsch')).toBeNull();
  expect(localizedSlug(records, 'de', 'gleich')).toBeNull();
});

test('x-default points to English, then to German', () => {
  expect(withDefaultLanguage({ de: 'd', en: 'e', tr: 't' })['x-default']).toBe('e');
  expect(withDefaultLanguage({ tr: 't', de: 'd' })['x-default']).toBe('d');
  expect(withDefaultLanguage({ de: 'd' })).toEqual({ de: 'd' });
});

test('project features appear in the page language, unknown ones as stored', () => {
  expect(projectTerm('Açık devre soğutma', 'en')).toBe('Open circuit cooling');
  expect(projectTerm('Açık devre soğutma', 'de')).toBe('Offener Kühlkreislauf');
  expect(projectTerm('Açık devre soğutma', 'tr')).toBe('Açık devre soğutma');
  expect(projectTerm('Gebze, Kocaeli', 'en')).toBe('Gebze, Kocaeli');
});

test('addresses without a language or with the old project path redirect in one step', async () => {
  const config = createRequire(import.meta.url)('../next.config.js');
  const rules: Array<{ source: string; destination: string; permanent: boolean }> = await config.redirects();
  expect(rules.every((rule) => rule.permanent)).toBe(true);
  const target = (source: string) => rules.find((rule) => rule.source === source)?.destination;
  expect(target('/')).toBe('/de');
  expect(target('/services/:path*')).toBe('/de/service/:path*');
  expect(target('/:locale(de|en|tr)/project/:path*')).toBe('/:locale/projects/:path*');
  expect((await config.rewrites()).beforeFiles).toEqual([]);
});
