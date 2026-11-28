import { memo, useState } from "react"
import { AppLink } from "@/components/navigation/app-link"
import { usePathname } from "@/lib/navigation"
import notify from "@/components/feedback/app-notify"
import { AppSheet } from "@/components/feedback/app-sheet"
import { AppHugeIcon, type IconName } from "@/components/general"
import { useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import { ROLES } from "@/config/roles"
import { useAuthSession } from "@/features/auth"
import { NOTIFICATION_COUNT, NotificationPanel } from "./notification-panel"
import { APP_ROUTES } from "@/config/routes"
import { m, lookupMessage } from "@/lib/i18n/messages";

/**
 * Bottom nav tablet/mobile — Menu · (Trang chủ) · Người dùng · Thông báo.
 *
 * Trang chủ nằm ở nút nổi giữa vì đó là đích quay về hay dùng nhất. Thông báo
 * thay ô Tài khoản: `NotificationBell` chỉ hiện từ `lg` trở lên, dưới đó
 * trước giờ không có đường nào tới thông báo, còn tài khoản đã có sẵn trong
 * sidebar và header.
 */

type MobileTab = {
  key: string
  labelKey: string
  href: string
  icon: IconName
  /** Route đã có page — false thì báo sắp ra mắt thay vì điều hướng. */
  ready: boolean
  match?: (pathname: string) => boolean
}

const USERS_TAB: MobileTab = {
  key: "users",
  labelKey: "users",
  href: APP_ROUTES.users,
  icon: "UserGroupIcon",
  ready: true,
  match: (p) => p.startsWith(APP_ROUTES.users),
}

const HOME_HREF = APP_ROUTES.dashboard

const MobileBottomNav = () => {
  const pathname = usePathname()
  // 768–1023px: bottom nav vẫn hiện nhưng sidebar chạy ở chế độ desktop, nên
  // trạng thái "đang mở" phải đọc đúng cờ tương ứng.
  const { toggleSidebar, openMobile, open, isMobile } = useSidebar()
  const menuOpen = isMobile ? openMobile : open

  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const { session } = useAuthSession()
  const leftTab =
    session.primaryRole === ROLES.Admin ? USERS_TAB : undefined

  const isHome = pathname === HOME_HREF || pathname.startsWith(`${HOME_HREF}/`)

  return (
    <>
      <nav
        className={cn(
          "sticky right-0 bottom-0 left-0 z-40 lg:hidden",
          "pb-safe border-t border-border/60 bg-background/95 backdrop-blur-md",
          "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:h-16",
          "before:bg-gradient-to-tr before:from-primary/12 before:via-transparent before:to-transparent"
        )}
        aria-label="Điều hướng chính"
      >
        <div className="relative flex items-end justify-between gap-1 px-3 pt-2 pb-2.5">
          <MobileNavButton
            icon="More01Icon"
            label={m["nav.mobileMenu"]() ?? "Menu"}
            active={menuOpen}
            onClick={toggleSidebar}
            aria-expanded={menuOpen}
          />

          {leftTab ? (
            <MobileTabItem
              tab={leftTab}
              label={lookupMessage(`nav.${leftTab.labelKey}`) ?? leftTab.labelKey}
              pathname={pathname}
            />
          ) : (
            <span className="min-w-0 flex-1" aria-hidden />
          )}

          {/* Nút nổi giữa — Trang chủ. */}
          <div className="relative mx-1 flex w-16 shrink-0 justify-center self-stretch">
            <AppLink
              href={HOME_HREF}
              aria-label={m["nav.mobileHome"]() ?? "Trang chủ"}
              aria-current={isHome ? "page" : undefined}
              className={cn(
                "absolute -top-6 flex size-14 items-center justify-center rounded-full",
                "border-[3px] border-background text-white",
                "bg-gradient-to-b from-primary to-brand-secondary",
                "shadow-[0_10px_24px_-6px_oklch(from_var(--primary)_l_c_h_/_0.55)]",
                "transition-transform duration-200 hover:scale-105 active:scale-95",
                "outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                isHome &&
                  "ring-2 ring-primary/30 ring-offset-2 ring-offset-background"
              )}
            >
              <AppHugeIcon icon="Home07Icon" className="size-7 text-white" />
            </AppLink>
          </div>

          <MobileNavButton
            icon="BellIcon"
            label={m["nav.mobileNotifications"]() ?? "Thông báo"}
            active={notificationsOpen}
            count={NOTIFICATION_COUNT}
            onClick={() => setNotificationsOpen(true)}
          />
        </div>
      </nav>

      <AppSheet
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
        defaultPlacement="bottom"
        showPlacementToggle={false}
        variant="narrow"
        title={m["nav.mobileNotifications"]() ?? "Thông báo"}
        hideFooter
      >
        <NotificationPanel />
      </AppSheet>
    </>
  )
}

const ITEM_CLASS =
  "relative z-[1] flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-1 transition-colors duration-200"

function itemTone(active: boolean) {
  return active ? "text-primary" : "text-muted-foreground"
}

function ItemBody({
  icon,
  label,
  active,
  count = 0,
}: {
  icon: IconName
  label: string
  active: boolean
  count?: number
}) {
  return (
    <>
      <span className="relative">
        <AppHugeIcon
          icon={icon}
          className={cn("size-6 transition-transform", active && "scale-105")}
        />
        {count > 0 && (
          <span className="absolute -top-1 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </span>
      <span
        className={cn(
          "max-w-full truncate text-[10px] leading-tight",
          active ? "font-semibold" : "font-medium"
        )}
      >
        {label}
      </span>
    </>
  )
}

/** Ô nav mở panel/sidebar tại chỗ thay vì điều hướng. */
function MobileNavButton({
  icon,
  label,
  active,
  count,
  onClick,
  ...rest
}: {
  icon: IconName
  label: string
  active: boolean
  count?: number
  onClick: () => void
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(ITEM_CLASS, itemTone(active))}
      {...rest}
    >
      <ItemBody icon={icon} label={label} active={active} count={count} />
    </button>
  )
}

function MobileTabItem({
  tab,
  label,
  pathname,
}: {
  tab: MobileTab
  label: string
  pathname: string
}) {
  const active = tab.match?.(pathname) ?? pathname.startsWith(tab.href)
  const className = cn(ITEM_CLASS, itemTone(active))

  if (!tab.ready) {
    return (
      <button
        type="button"
        aria-label={label}
        className={className}
        onClick={() => notify.info({ title: "Tính năng đang phát triển" })}
      >
        <ItemBody icon={tab.icon} label={label} active={active} />
      </button>
    )
  }

  return (
    <AppLink
      href={tab.href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      <ItemBody icon={tab.icon} label={label} active={active} />
    </AppLink>
  )
}

export default memo(MobileBottomNav)
