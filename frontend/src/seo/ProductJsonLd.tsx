import type { Product } from "@/features/products/products.type";
import { productFaqSchema } from "@ensotek/core/product-faq";
import { resolveMediaUrl } from "@/lib/media";
import JsonLd from "./JsonLd";
import { SITE_URL } from "./inventory";
import { graph, product } from "./jsonld";

/** Ürün ve yedek parça sayfalarının yapısal verisi: ürün ile metindeki soru-yanıtlar. */
export default function ProductJsonLd({ item, locale, section }: { item: Product; locale: string; section: "product" | "sparepart" }) {
  const images = [...new Set([item.image_url, ...(Array.isArray(item.images) ? item.images : [])].filter((src): src is string => !!src))]
    .map((src) => new URL(resolveMediaUrl(src), SITE_URL).href);
  const faq = productFaqSchema(item.description);
  return (
    <JsonLd
      id="product-jsonld"
      data={graph([
        {
          ...product({
            name: item.title,
            description: item.meta_description || item.description?.replace(/<[^>]*>/g, "").slice(0, 180) || undefined,
            image: images.length ? images : undefined,
            sku: item.product_code || undefined,
          }),
          brand: { "@type": "Brand", name: "Ensotek" },
          url: `${SITE_URL}/${locale}/${section}/${encodeURIComponent(item.slug)}`,
        },
        ...(faq ? [faq] : []),
      ])}
    />
  );
}
