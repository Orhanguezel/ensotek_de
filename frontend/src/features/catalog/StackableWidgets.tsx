"use client";

import React, { useState, useRef } from "react";
import { FileText, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import dynamic from "next/dynamic";
const CatalogModal = dynamic(() => import("./CatalogModal").then(m => m.CatalogModal), { ssr: false });

export const StackableWidgets: React.FC = () => {
  const t = useTranslations("ensotek.widgets");
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const catalogButtonRef = useRef<HTMLButtonElement>(null);
  const [hasOpenedCatalog, setHasOpenedCatalog] = useState(false);

  return (
    <>
      <div className="ens-sticky-widgets">
        <button
          ref={catalogButtonRef}
          type="button"
          className="ens-sticky-widgets__item"
          onClick={() => { setHasOpenedCatalog(true); setIsCatalogOpen(true); }}
          title={t("catalog_request")}
        >
          <span className="ens-sticky-widgets__icon">
            <FileText size={18} />
          </span>
          <span className="ens-sticky-widgets__label">{t("catalog_request")}</span>
        </button>

        <Link
          href="/offer"
          className="ens-sticky-widgets__item ens-sticky-widgets__item--offer"
          title={t("offer_request")}
        >
          <span className="ens-sticky-widgets__icon">
            <MessageSquare size={18} />
          </span>
          <span className="ens-sticky-widgets__label">{t("offer_request")}</span>
        </Link>
      </div>

      {hasOpenedCatalog && <CatalogModal open={isCatalogOpen} onOpenChange={setIsCatalogOpen} onCloseAutoFocus={(event) => { event.preventDefault(); catalogButtonRef.current?.focus(); }} />}
    </>
  );
};
