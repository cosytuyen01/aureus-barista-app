import { createFileRoute } from "@tanstack/react-router"

import { redirectToPath, toTrailingSlashPathname } from "@/lib/navigation"

/** Portals have no URL prefix: `/dev/x` redirects to `/x` (307, as before). */
export const Route = createFileRoute("/dev/$")({
  beforeLoad: ({ params }) => {
    throw redirectToPath(toTrailingSlashPathname(`/${params._splat ?? ""}`))
  },
})
