import { createFileRoute } from "@tanstack/react-router"

import { siteConfig } from "@/config/site"

/**
 * `/robots.txt`. Portal pages (behind sign-in) and the API carry no SEO value;
 * `/app/` and `/dev/` stay listed because those legacy prefixes still redirect.
 */
const ROBOTS_TXT = [
  "User-Agent: *",
  "Allow: /",
  "Disallow: /api/",
  "Disallow: /app/",
  "Disallow: /dev/",
  "",
  `Sitemap: ${new URL("sitemap.xml", siteConfig.url).toString()}`,
  "",
].join("\n")

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(ROBOTS_TXT, {
          headers: {
            "Content-Type": "text/plain",
            "Cache-Control": "public, max-age=0, must-revalidate",
          },
        }),
    },
  },
})
