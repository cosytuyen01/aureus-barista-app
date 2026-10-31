"use client"

import { memo } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { AppHugeIcon } from "@/components/general"
import { ToggleGroupTheme } from "@/components/data-entry"
import AppAvatar from "@/components/data-display/app-avatar"
import { RoleBadge } from "@/components/data-display/role-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_AVATARS } from "@/config/assets"
import { pickPrimaryRole } from "@/config/roles"
import { useT } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useAuthSession, useLogout } from "@/modules/auth"

interface UserMenuProps {
  /** Chỉ avatar — header mobile: vòng đặc, chữ trắng. */
  compact?: boolean
}

/** Ảnh riêng nếu có, không thì ảnh mặc định theo vai trò chính. */
function avatarSrc(
  avatarUrl: string | null | undefined,
  roles: readonly string[]
): string | undefined {
  const primaryRole = pickPrimaryRole(roles)
  return avatarUrl || (primaryRole ? ROLE_AVATARS[primaryRole] : undefined)
}

function UserMenuSkeleton() {
  return (
    <div className="relative flex h-11 items-center gap-3 px-0 lg:px-2">
      <div className="hidden flex-col items-end gap-1.5 lg:flex">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-9 w-9 rounded-full" />
    </div>
  )
}

/**
 * Menu người dùng ở header: tên, huy hiệu vai trò và đăng xuất.
 *
 * `NotificationBell` chỉ hiện từ `lg` trở lên nên ở mobile đây là nơi duy nhất
 * để đổi giao diện và thoát phiên.
 */
const UserMenu = ({ compact = false }: UserMenuProps) => {
  const { dict } = useT()
  const { session, profile, isProfileLoading } = useAuthSession()
  const logout = useLogout()

  if (isProfileLoading && !profile) return <UserMenuSkeleton />

  const fullName = profile?.fullName ?? dict.header.userMenu.fallbackName
  const src = avatarSrc(profile?.avatarUrl, session.roles)
  const handleLogout = () => logout.mutate()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "relative flex items-center gap-2 rounded-lg px-0 transition-colors hover:bg-accent",
            compact ? "size-10 shrink-0 p-0" : "h-12 lg:px-2"
          )}
        >
          {!compact && (
            <div className="hidden flex-col items-end lg:flex">
              <span className="mb-[1px] text-[13px] font-medium tracking-wide">
                {fullName}
              </span>
              <RoleBadge code={session.primaryRole} className="py-0 text-[10px]" />
            </div>
          )}
          <AppAvatar
            className={compact ? "size-9" : "h-10 w-10 p-0.5"}
            solid={compact}
            fullName={fullName}
            src={src}
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64" forceMount>
        <DropdownMenuGroup className="flex gap-2 p-1">
          <AppAvatar
            className="h-10 w-10 p-0.5"
            fullName={fullName}
            src={src}
          />
          <div className="min-w-0">
            <p className="truncate text-sm text-accent-foreground">
              {fullName}
            </p>
          </div>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <div className="flex items-center justify-between p-1 text-sm">
          {dict.header.settingsTheme}
          <ToggleGroupTheme />
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleLogout}
          disabled={logout.isPending}
          className="py-2 text-destructive focus:bg-destructive focus:text-destructive-foreground"
        >
          <AppHugeIcon icon="Logout01Icon" className="mr-2 size-5" />
          <span className="text-sm">
            {logout.isPending
              ? dict.auth.session.loggingOut
              : dict.header.userMenu.logout}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default memo(UserMenu)