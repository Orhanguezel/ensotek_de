import { expect, test } from 'bun:test';
import { completionDate } from '../src/utils/completionDate';
import { readableSpecKey, specLabelKey } from '../src/utils/specLabel';
import tr from '../public/locales/tr.json';
import en from '../public/locales/en.json';
import de from '../public/locales/de.json';

test('a 1 January record shows only its year, other dates are localized', () => {
  expect(completionDate('2024-01-01T00:00:00.000Z', 'tr')).toBe('2024');
  expect(completionDate('2024-05-17T00:00:00.000Z', 'de')).toBe('17. Mai 2024');
  expect(completionDate(null, 'tr')).toBe('');
});

test('the same property gets one label whatever language its key is in', () => {
  for (const key of ['amac', 'purpose', 'zweck']) expect(specLabelKey(key)).toBe('purpose');
  expect(specLabelKey('bilinmeyen')).toBeUndefined();
  expect(readableSpecKey('hucreSayisi')).toBe('Hucre sayisi');
  expect(readableSpecKey('CF-30')).toBe('CF-30');
});

test('every property and service type has a label in all three languages', () => {
  const keys = Object.keys(tr.ensotek.products.specLabels);
  for (const locale of [tr, en, de]) {
    expect(Object.keys(locale.ensotek.products.specLabels)).toEqual(keys);
    expect(Object.keys(locale.ensotek.customPage.serviceTypes)).toEqual(Object.keys(tr.ensotek.customPage.serviceTypes));
  }
  for (const key of keys) expect(specLabelKey(key)).toBe(key);
});
