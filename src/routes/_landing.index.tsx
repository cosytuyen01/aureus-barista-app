import { createFileRoute } from "@tanstack/react-router"

import { APP_LOGO } from "@/config/assets"
import { siteConfig } from "@/config/site"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { pageTitle } from "@/lib/seo/page-head"
import HomeScreen from "@/features/landing/screens/home-screen"

/** Organization JSON-LD: tells search engines which entity stands behind the site. */
const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: new URL(APP_LOGO.icon.replace(/^\//, ""), siteConfig.url).toString(),
  description: siteConfig.description,
}

export const Route = createFileRoute("/_landing/")({
  head: () => {
    // Page metadata stays in the base locale, as it did before the cookie
    // drove server rendering.
    const head = { locale: DEFAULT_LOCALE } as const
    const metaTitle = m["landing.metaTitle"]({}, head)
    const metaDescription = m["landing.metaDescription"]({}, head)
    const title = pageTitle(metaTitle)
    const url = new URL("/", siteConfig.url).toString()

    return {
      meta: [
        { title },
        { name: "description", content: metaDescription },
        { name: "robots", content: "index, follow" },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "vi" },
        { property: "og:url", content: url },
        { property: "og:title", content: title },
        { property: "og:description", content: metaDescription },
        { property: "og:site_name", content: siteConfig.name },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: metaDescription },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(ORGANIZATION_JSON_LD),
        },
      ],
    }
  },
  component: HomeScreen,
})
