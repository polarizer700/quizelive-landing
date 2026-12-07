import type { MetadataRoute } from "next";

import { operator, site } from "@shared/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: site.url,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...[
      operator.gamesUrl,
      operator.pricingUrl,
      operator.contactsUrl,
      operator.refundsUrl,
      operator.termsUrl,
      operator.privacyUrl,
      operator.cookiesUrl,
    ].map((path) => ({
      url: `${site.url}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
