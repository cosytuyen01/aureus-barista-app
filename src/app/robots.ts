import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

/**
 * File-convention route — Next.js serves this at /robots.txt.
 * `/app/*` (dashboard sau đăng nhập) và `/dev/*` (UI playground nội bộ)
 * không mang giá trị SEO và không nên bị crawl/index.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/app/", "/dev/"],
      },
    ],
    sitemap: new URL("sitemap.xml", siteConfig.url).toString(),
  };
}
