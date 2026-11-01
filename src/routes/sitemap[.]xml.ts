import { createFileRoute } from "@tanstack/react-router"

import { siteConfig } from "@/config/site"

/** Public pages only; portal routes require sign-in and must never be listed. */
const PUBLIC_PAGES = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
] as const

function buildSitemap(lastModified: Date): string {
  const urls = PUBLIC_PAGES.map(
    (page) =>
      [
        "<url>",
        `<loc>${new URL(page.path, siteConfig.url).toString()}</loc>`,
        `<lastmod>${lastModified.toISOString()}</lastmod>`,
        `<changefreq>${page.changeFrequency}</changefreq>`,
        `<priority>${page.priority}</priority>`,
        "</url>",
      ].join("\n")
  )

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n")
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(buildSitemap(new Date()), {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=0, must-revalidate",
          },
        }),
    },
  },
})
