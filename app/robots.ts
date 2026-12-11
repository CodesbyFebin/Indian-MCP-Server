import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { crawlerNames } from "@/lib/seo/crawling";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: crawlerNames,
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl()).href,
  };
}
