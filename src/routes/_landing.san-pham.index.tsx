import { createFileRoute } from "@tanstack/react-router"

import ProductListScreen from "@/features/landing/screens/product-list-screen"
import { siteConfig } from "@/config/site"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createLandingHead } from "@/lib/seo/landing-head"

export const Route = createFileRoute("/_landing/san-pham/")({
  validateSearch: (search: Record<string, unknown>) => ({
    group: typeof search.group === "string" ? search.group : undefined,
    shop: typeof search.shop === "string" ? search.shop : undefined,
    q: typeof search.q === "string" ? search.q : undefined,
  }),
  head: ({ match }) => {
    const locale = { locale: DEFAULT_LOCALE } as const
    const group = match.search.group
    const title = m["landing.products.list.title"]({}, locale)
    const description = m["landing.products.list.metaDescription"]({}, locale)
    const path =
      group && group !== "all" ? `/san-pham/?group=${group}` : "/san-pham/"

    return createLandingHead({
      title,
      description,
      path,
      type: "website",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        description,
        url: new URL("/san-pham/", siteConfig.url).toString(),
        isPartOf: {
          "@type": "WebSite",
          name: siteConfig.name,
          url: siteConfig.url,
        },
      },
    })
  },
  component: ProductListPage,
})

function ProductListPage() {
  const search = Route.useSearch()
  return <ProductListScreen search={search} />
}
