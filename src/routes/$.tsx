import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

import { fetchPortalState } from "@/features/auth/lib/portal-gate"

/**
 * Unknown URLs behave as in the Next app: anonymous visitors are sent to sign
 * in (the old edge gate covered every path), signed-in users get the 404 page.
 */
export const Route = createFileRoute("/$")({
  beforeLoad: async ({ context, location }) => {
    const state = await fetchPortalState(context.queryClient)
    if (!state.session && !state.hasAuthState) {
      throw redirect({
        to: "/auth/login/",
        search: { redirect: location.pathname },
      })
    }
    throw notFound()
  },
})
