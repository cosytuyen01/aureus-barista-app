"use client"

import type { ComponentProps } from "react"
import { AppContentShell } from "@/components/layout/app-content-shell"
import { PageBackground } from "@/components/layout/page-background"
import { cn } from "@/lib/utils"

/**
 * Vỏ trang dùng chung cho các màn có bản mobile riêng (trang chủ, tổ chức vùng,
 * danh sách chung, nhóm người dùng).
 *
 * Dưới `lg`: nền ảnh `PageBackground`, các section tự cuộn theo document (không
 * lồng thêm vùng cuộn), khoảng cách section 20px và chừa 7rem dưới đáy cho
 * bottom nav + bong bóng thao tác nhanh.
 *
 * `fillHeight`: dưới `lg` trang cao đúng bằng vùng nội dung của app thay vì
 * giãn theo nội dung — để MỘT vùng con tự cuộn (`InfiniteScroller`) trong khi
 * tiêu đề + toolbar đứng yên. Khoảng chừa 7rem dưới đáy khi đó chuyển vào
 * trong vùng cuộn (nơi gọi tự đặt), không đặt ở vỏ.
 *
 * Từ `lg` trở lên: trả nguyên `AppContentShell` cho desktop — mọi override đều
 * gắn `max-lg:` nên bố cục bảng (`isTableShell`) không bị đụng.
 */

const MOBILE_SURFACE =
  "max-lg:h-auto max-lg:min-h-full max-lg:space-y-5 max-lg:overflow-visible max-lg:bg-transparent max-lg:px-4 max-lg:pt-4 max-lg:pb-28"

const MOBILE_FILL = "max-lg:h-full max-lg:min-h-0 max-lg:pb-0"

export function MobilePageShell({
  className,
  fillHeight = false,
  isTableShell,
  ...props
}: ComponentProps<typeof AppContentShell> & { fillHeight?: boolean }) {
  const height = fillHeight ? "h-full" : "lg:h-full"

  return (
    <PageBackground mobileOnly className={height} contentClassName={height}>
      <AppContentShell
        className={cn(MOBILE_SURFACE, fillHeight && MOBILE_FILL, className)}
        isTableShell={fillHeight || isTableShell}
        {...props}
      />
    </PageBackground>
  )
}
