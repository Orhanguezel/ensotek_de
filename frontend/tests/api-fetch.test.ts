import { afterEach, expect, test } from 'bun:test';
import { apiFetch } from '../src/i18n/api-fetch';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const answers = (...codes: number[]) => {
  let calls = 0;
  globalThis.fetch = (async () => new Response(null, { status: codes[Math.min(calls++, codes.length - 1)] })) as unknown as typeof fetch;
  return () => calls;
};

test('waits and retries while the API limits requests', async () => {
  const calls = answers(429, 429, 200);
  expect((await apiFetch('http://api/x', undefined, [0, 0, 0])).status).toBe(200);
  expect(calls()).toBe(3);
});

test('gives the last answer back when the limit does not lift', async () => {
  const calls = answers(429);
  expect((await apiFetch('http://api/x', undefined, [0, 0])).status).toBe(429);
  expect(calls()).toBe(3);
});

test('other answers are not retried', async () => {
  const calls = answers(503);
  expect((await apiFetch('http://api/x', undefined, [0, 0])).status).toBe(503);
  expect(calls()).toBe(1);
});
