import { createFileRoute } from "@tanstack/react-router"

import { PlaceholderScreen } from "@/features/landing/screens/placeholder-screen"
import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import { createPageHead } from "@/lib/seo/page-head"

export const Route = createFileRoute("/_landing/nhan-mau")({
  head: () =>
    createPageHead({
      title: m["landing.nav.sample"]({}, { locale: DEFAULT_LOCALE }),
    }),
  component: () => (
    <PlaceholderScreen
      title={m["landing.nav.sample"]()}
      description={m["landing.placeholder.sample"]()}
    />
  ),
})
