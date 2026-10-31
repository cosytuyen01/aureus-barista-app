"use client"

import Link from "next/link"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { AppHugeIcon } from "@/components/general"
import { useIsMobile } from "@/hooks/use-mobile"
import { useT } from "@/lib/i18n/context"
import type { NavSection } from "@/config/nav"
import { siteConfig } from "@/config/site"
import AppLogo from "./app-logo"
import { NavItemRecursive } from "./nav-item-recursive"

interface AppSidebarProps {
  navSections: NavSection[]
}

/**
 * Sidebar không tự suy ra menu từ vai trò — nhận `navSections` đã giải quyết
 * sẵn từ layout phía server, nên không phụ thuộc store phía client.
 */
const AppSidebar = ({ navSections }: AppSidebarProps) => {
  const { open, toggleSidebar } = useSidebar()
  const isMobile = useIsMobile()
  const { dict } = useT()
  const sections = dict.navSections as Record<string, string>

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu className="h-9.5">
          <SidebarMenuItem>
            <AppLogo open={open} />
          </SidebarMenuItem>
          <SidebarMenuAction
            className="h-9 w-9 lg:hidden"
            onClick={toggleSidebar}
          >
            <AppHugeIcon icon="Cancel01Icon" />
          </SidebarMenuAction>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="pt-1">
        {navSections.map((section) => (
          <SidebarGroup key={section.key} className="py-2">
            {section.labelKey && (
              <SidebarGroupLabel className="pl-0 text-sm">
                {sections[section.labelKey] ?? section.labelKey}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((entry) => (
                  <NavItemRecursive
                    key={entry.key}
                    entry={entry}
                    onNavigate={isMobile ? toggleSidebar : undefined}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t px-4 py-2.5 group-data-[collapsible=icon]:hidden">
        <span className="text-xs leading-4 text-muted-foreground">
          Copyright ©{" "}
          <Link
            href={siteConfig.copyright.url}
            title={siteConfig.copyright.name}
            className="text-primary hover:underline"
          >
            {siteConfig.copyright.name}
          </Link>
        </span>
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
