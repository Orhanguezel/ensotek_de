import type { FastifyInstance } from 'fastify';
import { requireAuth } from './auth';
import { requireAdmin } from './roles';

/** Nested modules inherit both guards, including routes with no local hooks. */
export async function registerAdminScope(
  api: FastifyInstance,
  routes: (admin: FastifyInstance) => Promise<void>,
) {
  await api.register(async (admin) => {
    admin.addHook('onRequest', requireAuth);
    admin.addHook('onRequest', requireAdmin);
    await routes(admin);
  }, { prefix: '/admin' });
}
