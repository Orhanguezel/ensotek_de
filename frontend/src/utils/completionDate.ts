/** Yalnız yılı bilinen projeler 1 Ocak tarihiyle kayıtlıdır; onlarda gün uydurulmaz, yıl yazılır. */
export function completionDate(value: string | Date | null | undefined, locale: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  if (date.getUTCMonth() === 0 && date.getUTCDate() === 1) return String(date.getUTCFullYear());
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}
