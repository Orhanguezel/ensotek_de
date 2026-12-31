// =============================================================
// FILE: src/modules/catalog/router.ts
// Ensotek – Catalog Request Public Routes
// =============================================================

import type { FastifyInstance } from "fastify";
import { createCatalogRequestPublic, verifyCatalogRequestPublic } from "./controller";

export async function registerCatalog(app: FastifyInstance) {
  app.post(
    "/catalog-requests",
    { config: { public: true, rateLimit: { max: 5, timeWindow: '1 minute' } } },
    createCatalogRequestPublic,
  );
  app.get(
    "/catalog-requests/verify",
    { config: { public: true, rateLimit: { max: 20, timeWindow: '1 minute' } } },
    verifyCatalogRequestPublic,
  );
}
