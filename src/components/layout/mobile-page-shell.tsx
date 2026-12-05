import type { ComponentProps } from "react"
import { AppContentShell } from "@/components/layout/app-content-shell"
import { PageBackground } from "@/components/layout/page-background"
import { useMobileScreen } from "@/components/layout/mobile-stack"
import { cn } from "@/lib/utils"

/**
 * Vỏ trang dùng chung cho các màn có bản mobile riêng (trang chủ, tổ chức vùng,
 * danh sách HTX, nông hộ).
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
  "max-lg:h-auto max-lg:min-h-full max-lg:space-y-5 max-lg:overflow-visible max-lg:bg-transparent max-lg:px-4 max-lg:pt-4 max-lg:pb-[var(--mobile-page-bottom-padding,7rem)]"

const MOBILE_FILL = "max-lg:h-full max-lg:min-h-0 max-lg:pb-0"

export function MobilePageShell({
  className,
  fillHeight = false,
  isTableShell,
  ...props
}: ComponentProps<typeof AppContentShell> & { fillHeight?: boolean }) {
  const height = fillHeight ? "h-full" : "lg:h-full"
  // Ở cấp chi tiết, tiêu đề đã nằm ở thanh đầu trang chung (`MobileScreenHost`)
  // nên tiêu đề trong vỏ bị lặp lại — bỏ đi.
  const detailScreen = useMobileScreen()

  return (
    <PageBackground mobileOnly className={height} contentClassName={height}>
      <AppContentShell
        className={cn(MOBILE_SURFACE, fillHeight && MOBILE_FILL, className)}
        isTableShell={fillHeight || isTableShell}
        {...props}
        // Đặt SAU spread: ở cấp chi tiết, tiêu đề đã nằm ở thanh đầu trang
        // chung (`MobileScreenHost`) nên tiêu đề trong vỏ bị lặp lại — bỏ đi.
        title={detailScreen ? undefined : props.title}
      />
    </PageBackground>
  )
}
