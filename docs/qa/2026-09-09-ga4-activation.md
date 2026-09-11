# ensotek.de GA4 etkinleştirme — 9 Eylül 2026

Kullanıcı: mülk 504406901, ölçüm G-7S6TW9CNRJ; hedef Almanya sitesi ve `ensotek` tenant'ı.

Canlı Tanitio (`vps-vistainsaat`) `social_projects` ve `tenant_settings ga4` alanları bu iki kimliği zaten doğru taşıyordu. OAuth alanı da mevcut; bu görevde Google reporting erişimi sınanmadı. MOE tenant'ına bu kimlikler yazılmadı.

Site DB'sinde `ga4_measurement_id=G-7S6TW9CNRJ`, `gtm_container_id=GTM-WV5FRN93` mevcut. Sayfa GTM render etmediği için aktif yükleyici yoktu. Layout'a @next/third-parties 16.1.6 GoogleTagManager eklendi; ID site_settings'ten okunur ve formatı doğrulanır. Aynı GA4 için ayrı gtag kurulmadı. GTM'in yayınlanmış kaynak kodunda G-7S6TW9CNRJ ve ayrıca önceden mevcut G-XECX77LB6M Google tag tanımları var; GTM konfigürasyonu değiştirilmedi.

Production build ve TypeScript geçti. Önce ayrı 13023 portunda HTTP 200 ve GTM ID render kontrolü, sonra ensotek-frontend restart ile canlıya geçiş yapıldı. Yedek: /var/www/Ensotek/.releases/ensotek-de-gtm-20260909/previous-next . Backend/admin restart edilmedi.

Gerçek Chromium https://ensotek.de/de: GTM loader ve hedef gtag script'i yüklendi; tek yenilemede hedef G-7S6TW9CNRJ için `page_view` collect isteği gözlendi (region1.analytics.google.com/g/collect). Son tekrar: tek GTM script, tek hedef page_view, Google collect yanıtı HTTP 204. Tarayıcı testinde console error yok. GA4 standart rapor ekranında görünürlük ayrı bir sonuçtur; bu rapor tarayıcı gönderimini doğrular.

Uygulama referansı: https://nextjs.org/docs/app/guides/third-party-libraries#google-tag-manager
