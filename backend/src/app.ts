import { registerTanitioContent } from '@ensotek/shared-backend/integrations/tanitio';
import { pool as contentPool } from './db/client';
// =============================================================
// FILE: src/app.ts
// FIX: Audit module single-entry mount (registerAudit) + remove duplicate stream mount
// =============================================================

import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import authPlugin from './plugins/authPlugin';
import mysqlPlugin from '@/plugins/mysql';
import staticUploads from './plugins/staticUploads';
import { localeMiddleware } from '@/common/middleware/locale';

import type { FastifyInstance } from 'fastify';
import { env } from '@/core/env';
import { registerErrorHandlers } from '@/core/error';

// Public modüller
import { registerAuth } from '@/modules/auth/router';
import { registerStorage } from '@/modules/storage/router';
import { registerProfiles } from '@/modules/profiles/router';
import { registerCustomPages } from '@/modules/customPages/router';
import { registerSiteSettings } from '@/modules/siteSettings/router';
import { registerUserRoles } from '@/modules/userRoles/router';
import { registerFaqs } from '@/modules/faqs/router';
import { registerServices } from '@/modules/services/router';
import { registerReferences } from '@/modules/references/router';
import { registerMenuItems } from '@/modules/menuItems/router';
import { registerSlider } from '@/modules/slider/router';
import { registerCategories } from '@/modules/categories/router';
import { registerSubCategories } from '@/modules/subcategories/router';
import { registerContacts } from '@/modules/contact/router';
import { registerEmailTemplates } from '@/modules/email-templates/router';
import { registerFooterSections } from '@/modules/footerSections/router';
import { registerLibrary } from '@/modules/library/router';
import { registerMail } from '@/modules/mail/router';
import { registerNewsletter } from '@/modules/newsletter/router';
import { registerNotifications } from '@/modules/notifications/router';
import { registerProducts } from '@/modules/products/router';
import { registerReviews } from '@/modules/review/router';
import { registerSupport } from '@/modules/support/router';
import { registerChat } from '@/modules/chat/router';
// Offer modulu ARTIK PAYLASILAN moduldur (yerel kopya kaldirildi).
// Site-ozel olan tek sey teklif PDF'inin marka tasarimi; asagida enjekte ediliyor.
import { registerOffer } from '@ensotek/shared-backend/modules/offer/router';
import { setOfferPdfRenderer } from '@ensotek/shared-backend/modules/offer/service';
import { renderOfferPdfHtml } from '@/offer/pdf-template';

setOfferPdfRenderer(renderOfferPdfHtml);
import { registerCatalog } from '@/modules/catalog/router';
import { registerSites } from '@/modules/sites/router';
import { registerProject } from '@/modules/projects/router';

// ✅ Audit single entry
import { registerAudit } from '@/modules/audit/router';
import { shouldSkipAuditLog, writeRequestAuditLog, startRetentionJob } from '@/modules/audit/service';

// Admin modüller
import { requireAuth } from '@/common/middleware/auth';
import { requireAdmin as requireAdminRole } from '@/common/middleware/roles';
import { registerCustomPagesAdmin } from '@/modules/customPages/admin.routes';
import { registerSiteSettingsAdmin } from '@/modules/siteSettings/admin.routes';
import { registerUserAdmin } from '@/modules/auth/admin.routes';
import { registerFaqsAdmin } from '@/modules/faqs/admin.routes';
import { registerServicesAdmin } from '@/modules/services/admin.routes';
import { registerReferencesAdmin } from '@/modules/references/admin.routes';
import { registerStorageAdmin } from '@/modules/storage/admin.routes';
import { registerMenuItemsAdmin } from '@/modules/menuItems/admin.routes';
import { registerSliderAdmin } from '@/modules/slider/admin.routes';
import { registerCategoriesAdmin } from '@/modules/categories/admin.routes';
import { registerSubCategoriesAdmin } from '@/modules/subcategories/admin.routes';
import { registerContactsAdmin } from '@/modules/contact/admin.routes';
import { registerDbAdmin } from '@/modules/db_admin/admin.routes';
import { registerEmailTemplatesAdmin } from '@/modules/email-templates/admin.routes';
import { registerFooterSectionsAdmin } from '@/modules/footerSections/admin.routes';
import { registerLibraryAdmin } from '@/modules/library/admin.routes';
import { registerNewsletterAdmin } from '@/modules/newsletter/admin.routes';
import { registerProductsAdmin } from '@/modules/products/admin.routes';
import { registerReviewsAdmin } from '@/modules/review/admin.routes';
import { registerSupportAdmin } from '@/modules/support/admin.routes';
import { registerDashboardAdmin } from '@/modules/dashboard/admin.routes';
import { registerOfferAdmin } from '@ensotek/shared-backend/modules/offer/admin.routes';
import { registerCatalogAdmin } from '@/modules/catalog/admin.routes';
import { registerSitesAdmin } from '@/modules/sites/admin.routes';
import { registerProjectAdmin } from '@/modules/projects/admin.routes';
import { registerTelegram } from '@/modules/telegram/router';
import { registerTelegramAdmin } from '@/modules/telegram/admin.routes';
import { registerChatAdmin } from '@/modules/chat/admin.routes';
import { registerIpBlocklist } from '@/modules/ip-blocklist/router';
import { isIpBlocked } from '@/modules/ip-blocklist/service';
 

import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';

function parseCorsOrigins(v?: string | string[]): boolean | string[] {
  if (!v) return true;
  if (Array.isArray(v)) return v;
  const s = String(v).trim();
  if (!s) return true;
  const arr = s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  return arr.length ? arr : true;
}

export async function createApp() {
  const { default: buildFastify } = (await import('fastify')) as unknown as {
    default: (opts?: Parameters<FastifyInstance['log']['child']>[0]) => FastifyInstance;
  };

  const app = buildFastify({
    logger: env.NODE_ENV !== 'production',
  }) as FastifyInstance;

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(cors, {
    origin: parseCorsOrigins(env.CORS_ORIGIN as any),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-lang',
      'Prefer',
      'Accept',
      'Accept-Language',
      'X-Locale',
      'x-skip-auth',
      'Range',
    ],
    exposedHeaders: ['x-total-count', 'content-range', 'range'],
  });

  // Swagger docs
  await app.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Ensotek API',
        description: 'Ensotek Backend API Documentation',
        version: '0.1.0',
      },
      servers: [
        {
          url: `http://${process.env.HOST || 'localhost'}:${env.PORT}`,
          description: 'Local server',
        },
      ],
      components: {
        securitySchemes: {
          apiKey: {
            type: 'apiKey',
            name: 'Authorization',
            in: 'header',
          },
        },
      },
    },
    transform: jsonSchemaTransform,
  });

  await app.register(fastifySwaggerUi, {
    routePrefix: '/documentation',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
    // transformStaticCSP allow 'unsafe-inline' because of Swagger UI inline styles issue
    staticCSP: true,
    transformStaticCSP: (header) => {
      return header.replace('style-src', "style-src 'unsafe-inline'");
    },
  });

  const cookieSecret = env.COOKIE_SECRET;

  await app.register(cookie, {
    secret: cookieSecret,
    hook: 'onRequest',
    parseOptions: {
      httpOnly: true,
      path: '/',
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: env.NODE_ENV === 'production',
    },
  });

  await app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: { cookieName: 'access_token', signed: false },
  });

  app.addHook('onRequest', localeMiddleware);

  await app.register(authPlugin);
  await app.register(mysqlPlugin);

  app.get('/health', async () => ({ ok: true }));

  await app.register(multipart, {
    throwFileSizeLimit: true,
    limits: { fileSize: 20 * 1024 * 1024 },
  });

  await app.register(staticUploads);

  await app.register(
    async (api) => {
      api.get('/health', async () => ({ ok: true }));

      // ✅ IP Blocklist check: skip admin routes + excluded IPs to prevent self-lock
      api.addHook('onRequest', async (req, reply) => {
        if (req.url.startsWith('/api/admin')) return;
        const ip =
          (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ??
          req.socket?.remoteAddress ??
          '';
        if (!ip) return;
        if (env.AUDIT_EXCLUDE_IPS.includes(ip)) return; // kendi sunucusu asla engellenmez
        if (await isIpBlocked(ip)) {
          return reply.code(403).send({ error: { message: 'ip_blocked' } });
        }
      });

      // ✅ Audit request logger: /api scope'unda — TÜM API trafiğini loglar
      api.addHook('onResponse', async (req, reply) => {
        try {
          if (shouldSkipAuditLog(req)) return;
          const reqId = String((req as any).id || (req as any).reqId || '');
          const elapsed =
            typeof (reply as any).elapsedTime === 'number' ? (reply as any).elapsedTime : 0;
          await writeRequestAuditLog({ req, reply, reqId, responseTimeMs: elapsed });
        } catch (err) {
          (req as any).log?.warn?.({ err }, 'audit_request_log_failed');
        }
      });

      // Audit admin endpoints + SSE stream
      // Tüm /api/admin uçları tek kapsamda: önce kimlik, sonra admin rolü.
      // Modül içi korumalar bu kapıyı gevşetemez; açık kayıt veya Google girişiyle
      // alınan 'user' rolü hiçbir admin ucuna ulaşamaz (2026-12-14 güvenlik düzeltmesi).
      await api.register(
        async (admin) => {
          admin.addHook('onRequest', requireAuth);
          admin.addHook('onRequest', requireAdminRole);
          await admin.register(async (i) => registerAudit(i));
          await admin.register(async (i) => registerCustomPagesAdmin(i));
          await admin.register(async (i) => registerSiteSettingsAdmin(i));
          await admin.register(async (i) => registerUserAdmin(i));
          await admin.register(async (i) => registerFaqsAdmin(i));
          await admin.register(async (i) => registerServicesAdmin(i));
          await admin.register(async (i) => registerReferencesAdmin(i));
          await admin.register(async (i) => registerStorageAdmin(i));
          await admin.register(async (i) => registerMenuItemsAdmin(i));
          await admin.register(async (i) => registerSliderAdmin(i));
          await admin.register(async (i) => registerCategoriesAdmin(i));
          await admin.register(async (i) => registerSubCategoriesAdmin(i));
          await admin.register(async (i) => registerContactsAdmin(i));
          await admin.register(async (i) => registerDbAdmin(i));
          await admin.register(async (i) => registerEmailTemplatesAdmin(i));
          await admin.register(async (i) => registerFooterSectionsAdmin(i));
          await admin.register(async (i) => registerLibraryAdmin(i));
          await admin.register(async (i) => registerNewsletterAdmin(i));
          await admin.register(async (i) => registerProductsAdmin(i));
          await admin.register(async (i) => registerReviewsAdmin(i));
          await admin.register(async (i) => registerSupportAdmin(i));
          await admin.register(async (i) => registerChatAdmin(i));
          await admin.register(async (i) => registerTelegramAdmin(i));
          await admin.register(async (i) => registerDashboardAdmin(i));
          await admin.register(async (i) => registerOfferAdmin(i));
          await admin.register(async (i) => registerCatalogAdmin(i));
          await admin.register(async (i) => registerSitesAdmin(i));
          await admin.register(async (i) => registerProjectAdmin(i));
          await admin.register(async (i) => registerIpBlocklist(i));

          // AI Content Assist
          const { aiContentAssist } = await import('@/modules/ai/content');
          admin.post('/ai/content', aiContentAssist);
        },
        { prefix: '/admin' },
      );

      // --- Public modüller: /api/...
      await registerAuth(api);
      await registerStorage(api);
      await registerProfiles(api);
      await registerCustomPages(api);
      await registerSiteSettings(api);
      await registerUserRoles(api);
      await registerFaqs(api);
      await registerServices(api);
      await registerReferences(api);
      await registerMenuItems(api);
      await registerSlider(api);
      await registerCategories(api);
      await registerSubCategories(api);
      await registerContacts(api);
      await registerEmailTemplates(api);
      await registerFooterSections(api);
      await registerLibrary(api);
      await registerMail(api);
      await registerNewsletter(api);
      await registerNotifications(api);
      await registerProducts(api);
      await registerReviews(api);
      await registerSupport(api);
      await registerChat(api);
      await registerTelegram(api);
      await registerOffer(api);
      await registerCatalog(api);
      await registerSites(api);
      await registerProject(api);
    },
    { prefix: '/api' },
  );

  registerErrorHandlers(app);

  // Audit log retention cleanup (runs daily)
  startRetentionJob();

  await registerTanitioContent(app, { site: 'ensotek_de', apiKey: () => process.env.TANITIO_CONTENT_API_KEY, query: async (sql, values) => { const [rows] = await contentPool.query(sql, values); return rows as any[]; } });

  return app;
}
