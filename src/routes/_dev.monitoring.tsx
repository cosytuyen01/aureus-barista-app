import { createFileRoute } from "@tanstack/react-router"

import { MonitoringScreen } from "./-components/dev/monitoring-screen"

/** Required: `getDefaultPathForPortal("dev")` points here. */
export const Route = createFileRoute("/_dev/monitoring")({
  component: MonitoringScreen,
})
