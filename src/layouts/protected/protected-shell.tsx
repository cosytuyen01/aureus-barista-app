import { useEffect, useState, type ReactNode } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import type { NavSection } from "@/config/nav"
import AppHeader from "./app-header"
import AppSidebar from "./app-sidebar"
import MobileBottomNav from "./mobile-bottom-nav"
import { GlobalOverlays } from "./global-overlays"
import { SkeletonLayout } from "@/components/feedback/app-skeleton"

interface ProtectedShellProps {
  navSections: NavSection[]
  /** Đọc từ cookie `sidebar_state` ở layout phía server để không nháy khi tải lại. */
  defaultSidebarOpen: boolean
  children: ReactNode
}

/**
 * Vỏ chung cho cả App Portal và Dev Portal.
 *
 * Không gác token ở đây — `src/proxy.ts` đã chặn từ trước, layout phía server
 * kiểm tra thêm một lớp. Shell chỉ lo bố cục; layout route bọc
 * `AuthSessionProvider` bên ngoài để gate toàn màn đọc được profile mà không
 * dựng shell.
 *
 * `SidebarProvider` chạy ở chế độ không kiểm soát: nó tự lưu trạng thái vào
 * cookie `sidebar_state` và bắt phím tắt Cmd/Ctrl+B. Bọc thêm store bên ngoài
 * sẽ làm mất phần lưu trạng thái đó.
 */
export function ProtectedShell({
  navSections,
  defaultSidebarOpen,
  children,
}: ProtectedShellProps) {
  const [mounted, seMounted] = useState(false)

  useEffect(() => {
    queueMicrotask(() => seMounted(true))
  }, [])

  if (!mounted) return <SkeletonLayout />

  return (
    <SidebarProvider
      defaultOpen={defaultSidebarOpen}
      className="xl:flex xl:h-dvh xl:max-h-dvh xl:min-h-0"
    >
      <AppSidebar navSections={navSections} />
      <SidebarInset className="flex h-dvh max-h-dvh min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background transition-all duration-300 ease-in-out xl:h-full xl:max-h-full">
        <AppHeader />
        {/* Vùng cuộn của trang — `scroll-memory.ts` nhớ vị trí cuộn theo cấp mobile. */}
        <div
          data-scroll-memory="page"
          className="relative mx-auto min-h-0 w-full max-w-(--container-max-width) flex-1 overflow-x-clip overflow-y-auto bg-primary/5 max-lg:bg-transparent"
        >
          {children}
        </div>
        <MobileBottomNav />
      </SidebarInset>
      <GlobalOverlays />
    </SidebarProvider>
  )
}

export default ProtectedShell