import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/alerts", "/checklist", "/notifications", "/profile", "/settings", "/activity", "/api"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
