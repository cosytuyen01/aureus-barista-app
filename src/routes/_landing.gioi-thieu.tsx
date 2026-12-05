import { createFileRoute } from "@tanstack/react-router"

import { siteConfig } from "@/config/site"
import { AboutScreen } from "@/features/landing/screens/about-screen"
import { HOME_ABOUT_IMAGE } from "@/features/landing/lib/home-content"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createLandingHead } from "@/lib/seo/landing-head"

export const Route = createFileRoute("/_landing/gioi-thieu")({
  head: () => {
    const locale = { locale: DEFAULT_LOCALE } as const
    const title = m["landing.nav.about"]({}, locale)
    const description = m["landing.about.metaDescription"]({}, locale)

    return createLandingHead({
      title,
      description,
      path: "/gioi-thieu/",
      type: "website",
      image: HOME_ABOUT_IMAGE,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: title,
        description,
        url: new URL("/gioi-thieu/", siteConfig.url).toString(),
        isPartOf: {
          "@type": "WebSite",
          name: siteConfig.name,
          url: siteConfig.url,
        },
        about: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
          email: siteConfig.contact.email,
          telephone: siteConfig.contact.phone,
          address: siteConfig.contact.address,
        },
      },
    })
  },
  component: AboutScreen,
})
