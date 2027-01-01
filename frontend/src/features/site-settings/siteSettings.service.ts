import { AxiosRequestConfig } from 'axios';
import api from '@/lib/axios';
import type { SiteSetting, AppLocale } from './siteSettings.type';

const BASE = '/site_settings';
export const LAYOUT_SETTING_KEYS = ['site_logo', 'site_logo_light', 'site_logo_dark', 'company_brand', 'company_profile', 'socials', 'site_title'].join(',');

export const siteSettingsService = {
  // Keep layout data separate from full settings used by content pages.
  getLayout: (locale: string) => api.get<SiteSetting[]>(BASE, { params: { key_in: LAYOUT_SETTING_KEYS, locale } }).then((r) => r.data),
  getKeys: (keys: string, locale: string) => api.get<SiteSetting[]>(BASE, { params: { key_in: keys, locale } }).then((r) => r.data),
  getAll: (config?: AxiosRequestConfig) => api.get<SiteSetting[]>(BASE, config).then((r) => r.data),
  getByKey: (key: string, config?: AxiosRequestConfig) => api.get<SiteSetting>(`${BASE}/${key}`, config).then((r) => r.data),
  getAppLocales: () => api.get<AppLocale[]>(`${BASE}/app-locales`).then((r) => r.data),
  getDefaultLocale: () =>
    api
      .get<string | { locale?: string }>(`${BASE}/default-locale`)
      .then((r) =>
        typeof r.data === "string"
          ? { locale: r.data }
          : { locale: r.data?.locale ?? "" },
      ),
};
