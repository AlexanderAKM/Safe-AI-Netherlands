import type { MetadataRoute } from "next";

const siteUrl = "https://safeainetherlands.org";

// Written once at build time into the static export (required since Next 15).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
