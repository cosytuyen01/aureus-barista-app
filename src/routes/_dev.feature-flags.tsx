import { createFileRoute } from "@tanstack/react-router"

import { AppCard } from "@/components/layout/app-card"
import { ROLE_CODES } from "@/config/roles"

import { RolesAccessTable } from "./-components/dev/roles-access-table"

export const Route = createFileRoute("/_dev/feature-flags")({
  component: FeatureFlagsPage,
})

/** States the live rule: App Portal for every valid role, Dev Portal for Admin only. */
function FeatureFlagsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 p-4 md:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Cờ tính năng</h1>

      <AppCard title="Quyền truy cập portal">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">
            App Portal mở cho mọi vai trò hợp lệ. Dev Portal chỉ mở cho tài khoản
            có vai trò <strong className="text-foreground">Admin</strong>.
          </p>

          <RolesAccessTable codes={ROLE_CODES} />
        </div>
      </AppCard>
    </div>
  )
}
