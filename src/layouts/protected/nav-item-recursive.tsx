"use client"

import Link from "next/link"
import { usePathname } from "@/lib/navigation"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
} from "@/components/ui/sidebar"
import { AppHugeIcon } from "@/components/general"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useT } from "@/lib/i18n/context"
import {
  isNavEntryActive,
  isNavLinkActive,
  type NavGroupChild,
  type NavEntry,
} from "@/config/nav"
import { resolveNavReadiness } from "@/config/nav/nav-readiness"

function NavLinkItem({
  entry,
  onNavigate,
}: {
  entry: Extract<NavEntry, { type: "link" }>
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const active = isNavLinkActive(entry, pathname)
  const readiness = resolveNavReadiness(entry)
  const { dict } = useT()
  const nav = dict.nav as Record<string, string>
  const label = nav[entry.labelKey] ?? entry.labelKey

  // Mục chưa có màn hình: hiện để thấy lộ trình nhưng không cho bấm vào 404.
  if (readiness === "none") {
    return (
      <SidebarMenuItem>
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarMenuButton
              aria-disabled
              className="h-9 cursor-not-allowed px-3 text-base opacity-50"
              onClick={(e) => e.preventDefault()}
            >
              {entry.iconKey && <AppHugeIcon icon={entry.iconKey} />}
              <span className="truncate">{label}</span>
              <span className="ml-auto size-1.5 shrink-0 rounded-full bg-muted-foreground/40" />
            </SidebarMenuButton>
          </TooltipTrigger>
          <TooltipContent side="right">{nav.readiness_none}</TooltipContent>
        </Tooltip>
      </SidebarMenuItem>
    )
  }

  return (
    <SidebarMenuItem onClick={onNavigate}>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={label}
        // sidebar-primary (không phải primary) — để đổi kiểu nền/màu thương hiệu ở
        // AccountNav chi phối đúng màu mục đang active, xem globals.css.
        className="h-9 px-3 text-base data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:hover:bg-sidebar-primary/90"
      >
        <Link href={entry.path} target={entry.target} title={label}>
          {entry.iconKey && <AppHugeIcon icon={entry.iconKey} />}
          <span className="truncate">{label}</span>
          {readiness !== "done" && (
            <span className="ml-auto size-1.5 shrink-0 rounded-full bg-amber-500" />
          )}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function NavItemRecursive({
  entry,
  onNavigate,
}: {
  entry: NavEntry | NavGroupChild
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const { dict } = useT()
  const groupNav = dict.nav as Record<string, string>

  if (entry.type === "divider") {
    return <li aria-hidden className="my-1 h-px bg-sidebar-border" />
  }

  if (entry.type === "link") {
    return <NavLinkItem entry={entry} onNavigate={onNavigate} />
  }

  const active = isNavEntryActive(entry, pathname)
  const groupLabel = groupNav[entry.labelKey] ?? entry.labelKey

  return (
    <Collapsible asChild defaultOpen={active} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton tooltip={groupLabel} isActive={active}>
            {entry.iconKey && <AppHugeIcon icon={entry.iconKey} />}
            <span className="truncate">{groupLabel}</span>
            <AppHugeIcon
              icon="ArrowRight01Icon"
              className={cn(
                "ml-auto transition-transform duration-200",
                "group-data-[state=open]/collapsible:rotate-90"
              )}
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {entry.children.map((child) => (
              <NavItemRecursive
                key={child.key}
                entry={child}
                onNavigate={onNavigate}
              />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}
