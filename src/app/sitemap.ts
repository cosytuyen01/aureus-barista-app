import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

/**
 * File-convention route — Next.js serves this at /sitemap.xml.
 * Chỉ liệt kê route công khai thực sự đáng index; `/app/*` (yêu cầu đăng
 * nhập) và `/dev/*` (playground nội bộ) bị loại trừ qua robots.ts.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}