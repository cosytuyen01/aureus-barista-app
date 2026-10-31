"use client"

import Link from "next/link"
import { AppCard } from "@/components/layout/app-card"
import { AppContentShell } from "@/components/layout/app-content-shell"
import { Button } from "@/components/ui/button"
import { ROLES } from "@/config/roles"
import { APP_ROUTES } from "@/config/routes"
import GreetingTitle from "@/layouts/protected/greeting-title"
import { useT } from "@/lib/i18n"
import { useAuthSession } from "@/modules/auth"

/**
 * Màn chào sau đăng nhập. Dự án mới thay nội dung bằng dashboard thật nhưng
 * giữ route `/dashboard`: menu và điều hướng sau đăng nhập đều trỏ vào đây.
 */
export function DashboardScreen() {
  const { dict } = useT()
  const { session } = useAuthSession()
  const copy = dict.dashboard

  return (
    <AppContentShell title={copy.title} description={copy.description}>
      <div className="flex flex-col gap-5 md:gap-6">
        <GreetingTitle />
        <AppCard title={copy.nextSteps.title}>
          <p className="text-sm leading-6 text-muted-foreground">
            {copy.nextSteps.body}
          </p>
          {session.primaryRole === ROLES.Admin && (
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href={APP_ROUTES.users}>{copy.nextSteps.openUsers}</Link>
            </Button>
          )}
        </AppCard>
      </div>
    </AppContentShell>
  )
}