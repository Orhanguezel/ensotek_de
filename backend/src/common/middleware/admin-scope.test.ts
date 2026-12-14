import { afterAll, beforeAll, expect, mock, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';

const readRole = mock(async () => [] as { id: string }[]);
mock.module('@/db/client', () => ({
  db: { select: () => ({ from: () => ({ where: () => ({ limit: readRole }) }) }) },
}));
const { registerAdminScope } = await import('./admin-scope');
const app = Fastify();
let handled = 0;
async function handle() { handled++; return { ok: true }; }

beforeAll(async () => {
  await app.register(cookie);
  await app.register(jwt, { secret: randomBytes(32).toString('hex') });
  await app.register(async (api) => {
    api.get('/health', async () => ({ ok: true }));
    await registerAdminScope(api, async (admin) => {
      admin.post('/direct', handle);
      await admin.register(async (child) => { child.get('/nested', handle); });
    });
  }, { prefix: '/api' });
  await app.ready();
});
afterAll(async () => { await app.close(); });

test('public health is outside the admin scope', async () => {
  expect((await app.inject('/api/health')).statusCode).toBe(200);
});

for (const [method, path] of [['GET', 'nested'], ['POST', 'direct']] as const) {
  test(path + ' checks identity, purpose and role before calling handlers', async () => {
    const request = (headers: Record<string, string> = {}) =>
      app.inject({ method, url: '/api/admin/' + path, headers });
    const bearer = (claims: object) => ({ authorization: 'Bearer ' + app.jwt.sign(claims) });
    handled = 0;
    readRole.mockClear();
    expect((await request()).statusCode).toBe(401);
    expect((await request(bearer({ sub: 'demo', role: 'admin', purpose: 'reset' }))).statusCode).toBe(401);
    expect(readRole).not.toHaveBeenCalled();
    expect((await request(bearer({ sub: 'demo', role: 'user' }))).statusCode).toBe(403);
    expect(readRole).toHaveBeenCalledTimes(1);
    expect(handled).toBe(0);
    expect((await request(bearer({ sub: 'demo', role: 'admin' }))).statusCode).toBe(200);
    const cookie = 'access_token=' + app.jwt.sign({ sub: 'demo', roles: ['admin'] });
    expect((await request({ cookie })).statusCode).toBe(200);
    readRole.mockResolvedValueOnce([{ id: 'existing-admin' }]);
    expect((await request(bearer({ sub: 'existing-admin' }))).statusCode).toBe(200);
    expect(handled).toBe(3);
  });
}
