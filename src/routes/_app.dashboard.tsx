import { createFileRoute } from "@tanstack/react-router"

import { DashboardScreen } from "@/features/app/dashboard/screens"

/** Where every role lands after sign-in; menus and redirects point here. */
export const Route = createFileRoute("/_app/dashboard")({
  component: DashboardScreen,
})
