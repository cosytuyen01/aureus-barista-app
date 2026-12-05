import { createFileRoute } from "@tanstack/react-router"

import BlogListScreen from "@/features/landing/screens/blog-list-screen"
import { siteConfig } from "@/config/site"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createLandingHead } from "@/lib/seo/landing-head"

export const Route = createFileRoute("/_landing/tin-tuc/")({
  head: () => {
    const locale = { locale: DEFAULT_LOCALE } as const
    const title = m["landing.blog.list.title"]({}, locale)
    const description = m["landing.blog.list.metaDescription"]({}, locale)
    return createLandingHead({
      title,
      description,
      path: "/tin-tuc/",
      type: "website",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: title,
        description,
        url: new URL("/tin-tuc/", siteConfig.url).toString(),
        publisher: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
        },
      },
    })
  },
  component: BlogListScreen,
})
