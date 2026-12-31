// ===================================================================
// FILE: src/modules/newsletter/router.ts
// ===================================================================

import type { FastifyInstance } from "fastify";
import {
  subscribeNewsletterPublic,
  unsubscribeNewsletterPublic,
} from "./controller";

const BASE = "/newsletter";

export async function registerNewsletter(app: FastifyInstance) {
  // Public subscribe / unsubscribe
  app.post(
    `${BASE}/subscribe`,
    { config: { public: true, rateLimit: { max: 5, timeWindow: '1 minute' } } },
    subscribeNewsletterPublic,
  );

  app.post(
    `${BASE}/unsubscribe`,
    { config: { public: true, rateLimit: { max: 5, timeWindow: '1 minute' } } },
    unsubscribeNewsletterPublic,
  );
}
