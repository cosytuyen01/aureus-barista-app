import { AppLink } from "@/components/navigation/app-link"
import { AppCard } from "@/components/layout/app-card"
import { AppContentShell } from "@/components/layout/app-content-shell"
import { Button } from "@/components/ui/button"
import { ROLES } from "@/config/roles"
import { APP_ROUTES } from "@/config/routes"
import GreetingTitle from "@/layouts/protected/greeting-title"
import { useAuthSession } from "@/features/auth"
import { m } from "@/lib/i18n/messages";

/**
 * Màn chào sau đăng nhập. Dự án mới thay nội dung bằng dashboard thật nhưng
 * giữ route `/dashboard`: menu và điều hướng sau đăng nhập đều trỏ vào đây.
 */
export function DashboardScreen() {
  const { session } = useAuthSession()
  return (
    <AppContentShell title={m["dashboard.title"]()} description={m["dashboard.description"]()}>
      <div className="flex flex-col gap-5 md:gap-6">
        <GreetingTitle />
        <AppCard title={m["dashboard.nextSteps.title"]()}>
          <p className="text-sm leading-6 text-muted-foreground">
            {m["dashboard.nextSteps.body"]()}
          </p>
          {session.primaryRole === ROLES.Admin && (
            <Button asChild variant="outline" size="sm" className="mt-4">
              <AppLink href={APP_ROUTES.users}>{m["dashboard.nextSteps.openUsers"]()}</AppLink>
            </Button>
          )}
        </AppCard>
      </div>
    </AppContentShell>
  )
}