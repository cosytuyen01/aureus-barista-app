import { createElement } from "react"

import type { NavMenuNode } from "@/components/navigation"
import type { LandingNavItem } from "@/config/nav"

/**
 * Cầu nối giữa cấu hình điều hướng của landing và primitive `NavMenuBar`.
 *
 * `NavMenuBar` cố ý không biết gì về i18n để còn tái sử dụng ở source khác,
 * nên việc tra từ điển nằm hết ở đây — cả header desktop lẫn sheet mobile đều
 * dùng chung một lần dịch.
 */
export function toNavMenuNodes(
  items: LandingNavItem[],
  nav: Record<string, string>
): NavMenuNode[] {
  return items.map((item) => ({
    key: item.key,
    label: nav[item.labelKey] ?? item.labelKey,
    href: item.href,
    description: item.descriptionKey ? nav[item.descriptionKey] : undefined,
    icon: item.image
      ? createElement("img", {
          src: item.image,
          alt: "",
          width: 40,
          height: 40,
          className:
            "size-9 shrink-0 rounded-lg object-cover ring-1 ring-brand-secondary/10",
        })
      : undefined,
    children: item.children?.length
      ? toNavMenuNodes(item.children, nav)
      : undefined,
  }))
}

/**
 * Active theo pathname, bỏ qua phần neo `#...` và query `?...`.
 *
 * Neo trỏ về trang chủ (`/#section`) không được tính là active: mọi mục trong
 * dropdown đều sẽ sáng cùng lúc khi đang đứng ở trang chủ.
 */
export function isNavNodeActive(node: NavMenuNode, pathname: string): boolean {
  const path = (node.href?.split("#")[0] ?? "").split("?")[0]
  if (
    path &&
    path !== "/" &&
    (pathname === path ||
      pathname.startsWith(`${path}/`) ||
      pathname === `${path}/`)
  ) {
    return true
  }
  return node.children?.some((child) => isNavNodeActive(child, pathname)) ?? false
}
