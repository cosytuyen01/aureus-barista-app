import type { NavMenuNode } from '@/components/navigation';
import type { LandingNavItem } from '@/config/nav';

/**
 * Cầu nối giữa cấu hình điều hướng của landing và primitive `NavMenuBar`.
 *
 * `NavMenuBar` cố ý không biết gì về i18n để còn tái sử dụng ở source khác,
 * nên việc tra từ điển nằm hết ở đây — cả header desktop lẫn sheet mobile đều
 * dùng chung một lần dịch.
 */
export function toNavMenuNodes(
  items: LandingNavItem[],
  nav: Record<string, string>,
): NavMenuNode[] {
  return items.map((item) => ({
    key: item.key,
    label: nav[item.labelKey] ?? item.labelKey,
    href: item.href,
    description: item.descriptionKey ? nav[item.descriptionKey] : undefined,
    children: item.children?.length ? toNavMenuNodes(item.children, nav) : undefined,
  }));
}

/**
 * Active theo pathname, bỏ qua phần neo `#...`.
 *
 * Neo trỏ về trang chủ (`/#section`) không được tính là active: mọi mục trong
 * dropdown "Giải pháp" đều sẽ sáng cùng lúc khi đang đứng ở trang chủ.
 */
export function isNavNodeActive(node: NavMenuNode, pathname: string): boolean {
  const path = node.href?.split('#')[0] ?? '';
  if (path && path !== '/' && (pathname === path || pathname.startsWith(`${path}/`))) return true;
  return node.children?.some((child) => isNavNodeActive(child, pathname)) ?? false;
}
