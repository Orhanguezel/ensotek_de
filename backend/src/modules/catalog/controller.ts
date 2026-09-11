import { requestOrigin, assertCatalogUrlAvailable, verificationResultHtml } from "@ensotek/shared-backend/modules/catalogRequests/controller";
// =============================================================
// FILE: src/modules/catalog/controller.ts (PUBLIC)
// =============================================================

import type { RouteHandler } from "fastify";
import { createHash, randomBytes } from "node:crypto";
import { catalogRequestBodySchema, type CatalogRequestBody } from "./validation";
import {
  createCatalogRequest,
  consumeCatalogVerificationToken,
  getCatalogRequestById,
  getCatalogRequestByVerificationHash,
  updateCatalogRequest,
} from "./repository";
import {
  resolveCatalogUrl,
  sendCatalogToCustomer,
  sendCatalogVerificationMail,
  triggerNewCatalogRequestNotifications,
} from "./service";

const isTruthyBoolLike = (v: any) => v === true || v === 1 || v === "1" || v === "true";
const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export const createCatalogRequestPublic: RouteHandler = async (req, reply) => {
  const parsed = catalogRequestBodySchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return reply.code(400).send({
      error: { message: "invalid_body", issues: parsed.error.flatten() },
    });
  }

  const b = parsed.data as CatalogRequestBody;

  try {
    const verificationToken = randomBytes(32).toString("hex");
    const catalogUrl = await resolveCatalogUrl(b.locale ?? "de");
    await assertCatalogUrlAvailable(catalogUrl);
    const id = await createCatalogRequest({
      status: "new",
      locale: b.locale ?? (req as any).locale ?? null,
      country_code: b.country_code ?? null,

      customer_name: b.customer_name.trim(),
      company_name:
        typeof b.company_name === "string" ? b.company_name.trim() : b.company_name ?? null,

      email: b.email.toLowerCase(),
      phone: typeof b.phone === "string" ? b.phone.trim() : b.phone ?? null,
      message: typeof b.message === "string" ? b.message.trim() : b.message ?? null,

      consent_marketing: isTruthyBoolLike(b.consent_marketing) ? (1 as any) : (0 as any),
      consent_terms: isTruthyBoolLike(b.consent_terms) ? (1 as any) : (0 as any),

      admin_notes: null,
      email_sent_at: null,
      catalog_url: catalogUrl,
      verification_token_hash: tokenHash(verificationToken),
      verification_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
      failure_reason: null,
      last_attempt_at: null,
    } as any);

    const row = await getCatalogRequestById(id);

    try {
      const verificationUrl = `${requestOrigin(req)}/api/catalog-requests/verify?token=${verificationToken}&locale=${encodeURIComponent(row?.locale || "de")}`;
      await sendCatalogVerificationMail({
        id,
        locale: row?.locale ?? "de",
        customer_name: row?.customer_name ?? b.customer_name,
        company_name: row?.company_name ?? null,
        email: row?.email ?? b.email,
      }, verificationUrl);
      await updateCatalogRequest(id, { last_attempt_at: new Date() as any, failure_reason: null } as any);
    } catch (err: any) {
      const reason = `verification_mail_send_failed: ${err?.code || ""} ${err?.message || err}`.trim().slice(0, 4000);
      await updateCatalogRequest(id, { status: "failed" as any, failure_reason: reason as any, last_attempt_at: new Date() as any } as any);
      req.log?.error?.({ err, id, reason }, "catalog_verification_mail_failed");
    }

    // Admin notify + admin mail
    try {
      await triggerNewCatalogRequestNotifications({
        id,
        locale: row?.locale ?? b.locale ?? (req as any).locale ?? "en",
        country_code: row?.country_code ?? b.country_code ?? null,
        customer_name: row?.customer_name ?? b.customer_name,
        company_name: row?.company_name ?? (b.company_name ?? null),
        email: row?.email ?? b.email,
        phone: row?.phone ?? (b.phone ?? null),
        message: row?.message ?? (b.message ?? null),
      });
    } catch (err: any) {
      req.log?.error?.({ err }, "catalog_public_admin_notify_failed");
    }

    return reply.code(201).send(row ?? { id });
  } catch (err: any) {
    req.log?.error?.({ err }, "catalog_create_public_failed");
    return reply.code(500).send({ error: { message: "catalog_create_public_failed" } });
  }
};

export const verifyCatalogRequestPublic: RouteHandler = async (req, reply) => {
  const token = typeof (req.query as any)?.token === "string" ? String((req.query as any).token).trim() : "";
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return reply.type("text/html; charset=utf-8").code(400).send(
      verificationResultHtml("invalid", String((req.query as any)?.locale || "de"), req),
    );
  }
  const row = await getCatalogRequestByVerificationHash(tokenHash(token));
  if (!row || !row.verification_expires_at || row.verification_expires_at.getTime() < Date.now()) {
    return reply.type("text/html; charset=utf-8").code(410).send(
      verificationResultHtml("expired", String((req.query as any)?.locale || "de"), req),
    );
  }
  try {
    await assertCatalogUrlAvailable(String(row.catalog_url || ""));
    if (!await consumeCatalogVerificationToken(row.id, tokenHash(token))) return reply.type("text/html; charset=utf-8").code(410).send(verificationResultHtml("expired", row.locale || "de", req));
    const ok = await sendCatalogToCustomer({
      id: row.id,
      locale: row.locale ?? "de",
      country_code: row.country_code,
      customer_name: row.customer_name,
      company_name: row.company_name,
      email: row.email,
      phone: row.phone,
      message: row.message,
    });
    if (!ok) throw new Error("catalog_mail_failed");
    return reply.type("text/html; charset=utf-8").send(
      verificationResultHtml("success", row.locale || "de", req),
    );
  } catch (err: any) {
    const reason = `catalog_delivery_failed: ${err?.code || ""} ${err?.message || err}`.trim().slice(0, 4000);
    await updateCatalogRequest(row.id, { status: "failed" as any, failure_reason: reason as any, last_attempt_at: new Date() as any } as any);
    req.log?.error?.({ err, id: row.id, reason }, "catalog_verified_delivery_failed");
    return reply.type("text/html; charset=utf-8").code(502).send(
      verificationResultHtml("failed", row.locale || "de", req),
    );
  }
};
