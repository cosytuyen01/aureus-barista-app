import { siteConfig } from "@/config/site"

import { pageTitle } from "./page-head"

type HeadMeta =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string }

/** Head SEO cho trang landing công khai (canonical + Open Graph + optional JSON-LD). */
export function createLandingHead(input: {
  title: string
  description: string
  path: string
  type?: "website" | "article"
  image?: string
  publishedTime?: string
  noIndex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}) {
  const title = pageTitle(input.title)
  const url = new URL(input.path, siteConfig.url).toString()
  const image = input.image
    ? new URL(input.image.replace(/^\//, ""), siteConfig.url).toString()
    : undefined

  const meta: HeadMeta[] = [
    { title },
    { name: "description", content: input.description },
    {
      name: "robots",
      content: input.noIndex ? "noindex, nofollow" : "index, follow",
    },
    { property: "og:type", content: input.type ?? "website" },
    { property: "og:locale", content: "vi" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: input.description },
    { property: "og:site_name", content: siteConfig.name },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: input.description },
  ]

  if (image) {
    meta.push(
      { property: "og:image", content: image },
      { name: "twitter:image", content: image }
    )
  }
  if (input.publishedTime) {
    meta.push({ property: "article:published_time", content: input.publishedTime })
  }

  const scripts = input.jsonLd
    ? [
        {
          type: "application/ld+json" as const,
          children: JSON.stringify(
            Array.isArray(input.jsonLd) ? input.jsonLd : input.jsonLd
          ),
        },
      ]
    : undefined

  return {
    meta,
    links: [{ rel: "canonical" as const, href: url }],
    ...(scripts ? { scripts } : {}),
  }
}
