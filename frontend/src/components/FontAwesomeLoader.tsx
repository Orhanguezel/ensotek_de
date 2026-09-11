"use client";

import { useEffect } from "react";
import manifest from "./icon-css-manifest.json";

const knownClasses = new Set(manifest.knownClasses);

/** Small UI stylesheet first; preserve arbitrary CMS icons through a lazy fallback. */
export function FontAwesomeLoader() {
  useEffect(() => {
    const load = (href: string) => {
      if (document.querySelector(`link[href="${href}"]`)) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    };
    load(manifest.coreHref);
    let fallbackLoaded = false;
    const needsFallback = (element: Element) =>
      [...element.classList].some(name => name.startsWith("fa-") && !knownClasses.has(name));
    const inspect = (element: Element, descendants = true) => {
      if (fallbackLoaded) return;
      if (needsFallback(element) || (descendants && [...element.querySelectorAll('[class*="fa-"]')].some(needsFallback))) {
        fallbackLoaded = true;
        load(manifest.fallbackHref);
        observer.disconnect();
      }
    };
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof Element) inspect(record.target, false);
        for (const node of record.addedNodes) if (node instanceof Element) inspect(node);
      }
    });
    inspect(document.body);
    if (!fallbackLoaded) observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return null;
}
