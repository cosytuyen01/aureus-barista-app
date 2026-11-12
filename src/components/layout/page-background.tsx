import { AppImage } from "@/components/data-display/app-image"
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { APP_PAGE_IMAGES } from '@/config/assets'

interface PageBackgroundProps {
  children: ReactNode
  /** Đường dẫn ảnh nền. Mặc định `APP_PAGE_IMAGES.background`. */
  src?: string
  className?: string
  /**
   * Class cho lớp bọc nội dung. Cần khi trang bên trong dùng `h-full` (bố cục
   * bảng của desktop): lớp này nằm giữa nên phải dẫn chiều cao xuống, không thì
   * `h-full` rơi vào parent cao `auto` và panel co lại bằng nội dung.
   */
  contentClassName?: string
  /** Chỉ hiện nền dưới breakpoint `lg` (trang chủ mobile/tablet). */
  mobileOnly?: boolean
}

/**
 * Nền trang: ảnh ghim `fixed` theo viewport — nội dung cuộn, ảnh đứng yên.
 *
 * Sáng: nền trắng + `mix-blend-multiply` để PNG trong suốt đóng dấu lên đó.
 * Tối: PNG này gần như toàn trắng, giữ nguyên `bg-white` là cả trang nằm trên
 * một tấm giấy trắng và mọi chữ `text-foreground` (gần trắng) biến mất. Nên đổi
 * sang nền `--background` và hạ ảnh xuống mức chỉ còn là vệt sáng rất nhạt.
 */
export function PageBackground({
  children,
  src = APP_PAGE_IMAGES.background,
  className,
  contentClassName,
  mobileOnly = false,
}: PageBackgroundProps) {
  return (
    <div className={cn('relative min-h-full', className)}>
      <div
        className={cn(
          'pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white dark:bg-background',
          mobileOnly && 'lg:hidden',
        )}
        aria-hidden
      >
        <AppImage
          sizes="100vw"
          src={src}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-top mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-normal"
        />
      </div>
      {/*
        KHÔNG đặt `z-index` ở đây: lớp nền là `fixed z-0` nên chỉ cần nội dung
        đứng sau nó trong DOM là đã vẽ đè lên. Cho `z-10` vào thì wrapper tạo
        stacking context, nhốt mọi overlay `fixed` render bên trong trang
        (`AppResizeSheet` không portal) xuống dưới bottom nav `z-40`.
      */}
      <div className={cn('relative', contentClassName)}>{children}</div>
    </div>
  )
}
