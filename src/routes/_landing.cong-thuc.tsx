import { createFileRoute } from "@tanstack/react-router"

import { siteConfig } from "@/config/site"
import { HOME_HERO_BANNER } from "@/features/landing/lib/home-content"
import { RecipeListScreen } from "@/features/landing/screens/recipe-list-screen"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createLandingHead } from "@/lib/seo/landing-head"

export const Route = createFileRoute("/_landing/cong-thuc")({
  head: () => {
    const locale = { locale: DEFAULT_LOCALE } as const
    const title = m["landing.recipes.list.title"]({}, locale)
    const description = m["landing.recipes.list.metaDescription"]({}, locale)

    return createLandingHead({
      title,
      description,
      path: "/cong-thuc/",
      type: "website",
      image: HOME_HERO_BANNER,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        description,
        url: new URL("/cong-thuc/", siteConfig.url).toString(),
        isPartOf: {
          "@type": "WebSite",
          name: siteConfig.name,
          url: siteConfig.url,
        },
      },
    })
  },
  component: RecipeListScreen,
})
