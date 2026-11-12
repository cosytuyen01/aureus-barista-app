import { createFileRoute } from "@tanstack/react-router"

import { DEFAULT_LOCALE } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"
import {
  isSafeRedirectPath,
  resolveSignedInRedirectPath,
} from "@/lib/auth/login-redirect"
import { redirectToPath } from "@/lib/navigation"
import { createPageHead } from "@/lib/seo/page-head"
import { fetchPortalState } from "@/features/auth/lib/portal-gate"
import LoginScreen from "@/features/auth/screens/login-screen"

type LoginSearch = { redirect?: string }

export const Route = createFileRoute("/auth/login")({
  // One place types and sanitises `redirect`: unsafe values are dropped, so
  // neither the gate nor the form can be turned into an open redirect.
  validateSearch: (search: { redirect?: unknown }): LoginSearch => {
    const value = search.redirect
    return typeof value === "string" && isSafeRedirectPath(value)
      ? { redirect: value }
      : {}
  },
  beforeLoad: async ({ context, search }) => {
    const state = await fetchPortalState(context.queryClient)
    if (!state.session) return

    const target = resolveSignedInRedirectPath({
      roles: state.session.roles,
      redirectParam: search.redirect,
    })
    if (target) throw redirectToPath(target)
  },
  head: () => {
    const head = { locale: DEFAULT_LOCALE } as const
    return createPageHead({
      title: m["auth.metaTitle"]({}, head),
      description: m["auth.metaDescription"]({}, head),
    })
  },
  component: LoginScreen,
})
