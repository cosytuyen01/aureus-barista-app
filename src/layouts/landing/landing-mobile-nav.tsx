import { AppLink } from "@/components/navigation/app-link"
import { Fragment, useMemo, useState } from "react"
import { MenuIcon } from "lucide-react"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import type { NavMenuNode } from "@/components/navigation"
import {
  LANDING_LOGIN_HREF,
  LANDING_NAV,
  LANDING_SAMPLE_HREF,
} from "@/config/nav"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"
import { toNavMenuNodes } from "./landing-nav-nodes"
import { m, messagesWithPrefix } from "@/lib/i18n/messages";

/** Thụt lề mỗi cấp, tính bằng rem — độ sâu là dữ liệu nên không dùng class tĩnh. */
const INDENT_REM = 0.875

function MobileNavNode({ node, depth }: { node: NavMenuNode; depth: number }) {
  return (
    <Fragment>
      <SheetClose asChild nativeButton={false}>
        <AppLink
          href={node.href ?? "#"}
          style={{ paddingLeft: `${0.5 + depth * INDENT_REM}rem` }}
          className={cn(
            "flex items-center gap-2.5 rounded-md py-2 pr-2 text-sm transition-colors duration-150 hover:bg-muted",
            depth === 0
              ? "font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {node.icon}
          {node.label}
        </AppLink>
      </SheetClose>

      {node.children?.map((child) => (
        <MobileNavNode key={child.key} node={child} depth={depth + 1} />
      ))}
    </Fragment>
  )
}

/**
 * Điều hướng landing trên màn hình hẹp.
 *
 * Cây menu bị làm phẳng thành danh sách thụt lề theo cấp — mở lồng accordion
 * trong một Sheet vốn đã cuộn được chỉ thêm cú chạm mà không cho thêm thông
 * tin. Đệ quy theo cùng cây dữ liệu với `NavMenuBar` nên thêm cấp ở config là
 * cả hai bề mặt cùng nhận.
 */
export function LandingMobileNav({ onDark = false }: { onDark?: boolean }) {
  const [open, setOpen] = useState(false)
  const navNodes = useMemo(
    () => toNavMenuNodes(LANDING_NAV, messagesWithPrefix("landing.nav.")),
    []
  )

  // Không có mục menu thì sheet chỉ lặp lại nút đăng nhập mà header đã hiện —
  // giấu hẳn trigger thay vì mở ra một panel rỗng.
  if (navNodes.length === 0) return null

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={m["landing.nav.openMenu"]()}
          className={cn(
            "lg:hidden",
            onDark && "text-white hover:bg-white/15 hover:text-white"
          )}
        >
          <MenuIcon />
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="w-[min(88vw,20rem)]">
        <SheetHeader>
          <SheetTitle>{siteConfig.name}</SheetTitle>
          <SheetDescription className="sr-only">
            {m["landing.footer.tagline"]()}
          </SheetDescription>
        </SheetHeader>

        <nav
          aria-label={m["landing.nav.primaryNav"]()}
          className="flex flex-col gap-0.5 overflow-y-auto px-4 pb-4"
        >
          {navNodes.map((node) => (
            <MobileNavNode key={node.key} node={node} depth={0} />
          ))}

          <SheetClose asChild nativeButton={false}>
            <AppLink href={LANDING_SAMPLE_HREF} className="mt-4">
              <Button size="lg" className="w-full">
                {m["landing.nav.sample"]()}
              </Button>
            </AppLink>
          </SheetClose>
          <SheetClose asChild nativeButton={false}>
            <AppLink href={LANDING_LOGIN_HREF} className="mt-2">
              <Button size="lg" variant="outline" className="w-full">
                {m["landing.nav.login"]()}
              </Button>
            </AppLink>
          </SheetClose>
        </nav>
      </SheetContent>
    </Sheet>
  )
}

export default LandingMobileNav
