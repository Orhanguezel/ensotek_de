// src/common/middleware/auth.ts

import type { FastifyRequest, FastifyReply } from "fastify";
import "@fastify/jwt";
import "@fastify/cookie";

/** JWT payload’ın bizde aradığımız minimum alanları */
export interface JwtUser {
  sub?: string;
  email?: string;
  role?: string;
  roles?: string[];
  is_admin?: boolean;
  [k: string]: unknown;
}

function looksAdmin(u: JwtUser | undefined): boolean {
  if (!u || u.purpose) return false;
  if (u.is_admin === true) return true;
  if (u.role === "admin") return true;
  if (Array.isArray(u.roles) && u.roles.includes("admin")) return true;
  return false;
}

/**
 * Cookie-first + Header fallback
 * - Cookies: access_token | accessToken
 * - Header: Authorization: Bearer <token>
 * Doğrulama başarılıysa req.user’ı set eder.
 */
export async function requireAuth(req: FastifyRequest, _reply: FastifyReply) {
  try {
    const cookies = (req.cookies ?? {}) as Record<string, string | undefined>;
    const cookieToken = cookies.access_token ?? cookies.accessToken;
    if (cookieToken) {
      const payload = (await req.server.jwt.verify(cookieToken)) as JwtUser;
      if (payload.purpose) throw new Error('invalid_access_token');
      (req as unknown as { user: JwtUser }).user = payload;
      return;
    }
    const auth = req.headers.authorization;
    if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
      await req.jwtVerify<JwtUser>();
      const u = (req as unknown as { user?: JwtUser }).user;
      if (!u || u.purpose) throw new Error('invalid_access_token');
      return;
    }
  } catch (err) {
    req.log.warn({err}, 'auth_failed');
    throw Object.assign(new Error('invalid_token'), { statusCode: 401, code: 'UNAUTHORIZED' });
  }
  throw Object.assign(new Error('no_token'), { statusCode: 401, code: 'UNAUTHORIZED' });
}

/** Yalnızca admin erişimine izin verir. */
export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  const u = (req as unknown as { user?: JwtUser }).user;
  if (!looksAdmin(u)) {
    return reply.code(403).send({ error: { message: "forbidden" } });
  }
}
