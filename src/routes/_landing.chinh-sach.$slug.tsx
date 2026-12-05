import { createFileRoute } from "@tanstack/react-router"

import { PlaceholderScreen } from "@/features/landing/screens/placeholder-screen"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createPageHead } from "@/lib/seo/page-head"

const POLICY_SLUGS = [
  "giao-hang",
  "doi-tra",
  "thanh-toan",
  "bao-mat",
] as const

type PolicySlug = (typeof POLICY_SLUGS)[number]

function isPolicySlug(slug: string): slug is PolicySlug {
  return (POLICY_SLUGS as readonly string[]).includes(slug)
}

function headTitle(slug: string): string {
  if (!isPolicySlug(slug)) {
    return m["landing.nav.policies"]({}, { locale: DEFAULT_LOCALE })
  }
  switch (slug) {
    case "giao-hang":
      return m["landing.nav.policyDelivery"]({}, { locale: DEFAULT_LOCALE })
    case "doi-tra":
      return m["landing.nav.policyReturns"]({}, { locale: DEFAULT_LOCALE })
    case "thanh-toan":
      return m["landing.nav.policyPayment"]({}, { locale: DEFAULT_LOCALE })
    case "bao-mat":
      return m["landing.nav.policyPrivacy"]({}, { locale: DEFAULT_LOCALE })
  }
}

function pageTitle(slug: string): string {
  if (!isPolicySlug(slug)) return m["landing.nav.policies"]()
  switch (slug) {
    case "giao-hang":
      return m["landing.nav.policyDelivery"]()
    case "doi-tra":
      return m["landing.nav.policyReturns"]()
    case "thanh-toan":
      return m["landing.nav.policyPayment"]()
    case "bao-mat":
      return m["landing.nav.policyPrivacy"]()
  }
}

export const Route = createFileRoute("/_landing/chinh-sach/$slug")({
  head: ({ params }) => createPageHead({ title: headTitle(params.slug) }),
  component: PolicyPage,
})

function PolicyPage() {
  const { slug } = Route.useParams()

  return (
    <PlaceholderScreen
      title={pageTitle(slug)}
      description={m["landing.placeholder.policy"]()}
    />
  )
}
