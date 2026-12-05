import { createFileRoute } from "@tanstack/react-router"

import { siteConfig } from "@/config/site"
import { ContactScreen } from "@/features/landing/screens/contact-screen"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createLandingHead } from "@/lib/seo/landing-head"

export const Route = createFileRoute("/_landing/lien-he")({
  head: () => {
    const locale = { locale: DEFAULT_LOCALE } as const
    const title = m["landing.contact.title"]({}, locale)
    const description = m["landing.contact.metaDescription"]({}, locale)

    return createLandingHead({
      title,
      description,
      path: "/lien-he/",
      type: "website",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: title,
        description,
        url: new URL("/lien-he/", siteConfig.url).toString(),
        mainEntity: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
          email: siteConfig.contact.email,
          telephone: siteConfig.contact.phone,
          address: {
            "@type": "PostalAddress",
            streetAddress: siteConfig.contact.address,
          },
        },
      },
    })
  },
  component: ContactScreen,
})
