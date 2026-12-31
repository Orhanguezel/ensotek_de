// ===================================================================
// FILE: src/modules/faqs/controller.ts
// ===================================================================

import type { FastifyRequest, RouteHandler } from "fastify";
import { pickRequestLocale } from "@ensotek/shared-backend/modules/_shared/request-locale";
import {
  listFaqs,
  getFaqMergedById,
  getFaqMergedBySlug,
} from "./repository";
import {
  faqListQuerySchema,
  type FaqListQuery,
} from "./validation";

const requestLocale = (req: FastifyRequest): string =>
  pickRequestLocale(req, (req.query as { locale?: unknown } | undefined)?.locale, req.defaultLocale);

/** LIST (public) */
export const listFaqsPublic: RouteHandler<{
  Querystring: FaqListQuery;
}> = async (req, reply) => {
  const parsed = faqListQuerySchema.safeParse(req.query ?? {});
  if (!parsed.success) {
    return reply.code(400).send({
      error: {
        message: "invalid_query",
        issues: parsed.error.issues,
      },
    });
  }

  const q = parsed.data;

  const { items, total } = await listFaqs({
    orderParam:
      typeof q.order === "string" ? q.order : undefined,
    sort: q.sort,
    order: q.orderDir,
    limit: q.limit,
    offset: q.offset,
    // Public için default sadece aktifler
    is_active: q.is_active ?? 1,
    q: q.q,
    slug: q.slug,
    category_id: q.category_id,
    sub_category_id: q.sub_category_id,
    locale: requestLocale(req),
    defaultLocale: req.defaultLocale,
  });

  reply.header("x-total-count", String(total ?? 0));
  return reply.send(items);
};

/** GET BY ID (public) */
export const getFaqPublic: RouteHandler<{
  Params: { id: string };
}> = async (req, reply) => {
  const row = await getFaqMergedById(
    requestLocale(req),
    req.defaultLocale,
    req.params.id,
  );
  if (!row) {
    return reply
      .code(404)
      .send({ error: { message: "not_found" } });
  }
  return reply.send(row);
};

/** GET BY SLUG (public) */
export const getFaqBySlugPublic: RouteHandler<{
  Params: { slug: string };
}> = async (req, reply) => {
  const row = await getFaqMergedBySlug(
    requestLocale(req),
    req.defaultLocale,
    req.params.slug,
  );
  if (!row) {
    return reply
      .code(404)
      .send({ error: { message: "not_found" } });
  }
  return reply.send(row);
};
