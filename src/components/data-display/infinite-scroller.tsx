"use client"

import { useRef, type ReactNode } from "react"

import { useInfiniteScroll } from "@/components/data-table/hooks/use-infinite-scroll"
import { Scroller } from "@/components/ui/scroller"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { EmptyState } from "./empty-state"

interface InfiniteScrollerProps {
  /** Số item đang hiển thị — quyết định empty state VÀ mốc "tự lấp đầy". */
  itemCount: number
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onFetchMore: () => void
  /**
   * Trang kế tải hỏng. Chỉ báo bằng chữ, không có nút: cuộn tới đáy lần nữa là
   * `useInfiniteScroll` tự gọi lại. Cơ chế tự lấp đầy KHÔNG lặp sau lỗi vì số
   * item không đổi (`autoFilledAtRef`), nên không có vòng request liên tục.
   */
  isFetchNextPageError?: boolean
  /** Dòng chốt khi đã tải hết, vd "Đã tải 37 / 37". */
  endLabel?: ReactNode
  /** px cách đáy để bắt đầu tải trang kế — mặc định khớp `useTableCore`. */
  threshold?: number
  className?: string
  children: ReactNode
  /** Thay `EmptyState` mặc định khi `itemCount === 0`. */
  emptyState?: ReactNode
}

/**
 * Danh sách dạng item cuộn vô hạn: `Scroller` + `useInfiniteScroll` của
 * `DataTableContainer` (`isScrollElement: true` vì gốc `Scroller` CHÍNH LÀ
 * phần tử `overflow-y-auto`). Tự tải trang kế khi cuộn gần đáy — không có nút
 * "Tải thêm". Cùng khuôn `InfiniteScroller` của Payment-DIP-web.
 *
 * Cha PHẢI cho chiều cao thật (cột flex có chiều cao, component này
 * `flex-1 min-h-0`). Nếu khung giãn theo nội dung thì không bao giờ có thanh
 * cuộn, và cơ chế tự lấp đầy sẽ nạp tuần tự hết mọi trang ngay khi mở màn.
 * Trên mobile dùng cùng `MobilePageShell fillHeight`.
 *
 * Skeleton lần tải đầu (chưa có item) là việc của nơi gọi; component này chỉ
 * lo phần tải thêm, lỗi tải thêm, dòng chốt và trạng thái rỗng.
 */
export function InfiniteScroller({
  itemCount,
  hasNextPage,
  isFetchingNextPage,
  onFetchMore,
  isFetchNextPageError = false,
  endLabel,
  threshold = 400,
  className,
  children,
  emptyState,
}: InfiniteScrollerProps) {
  const { dict } = useT()
  const scrollRef = useRef<HTMLDivElement>(null)

  useInfiniteScroll({
    containerRef: scrollRef,
    isScrollElement: true,
    enabled: true,
    hasNextPage,
    isFetchingNextPage,
    onFetchMore,
    threshold,
    rowCount: itemCount,
  })

  const footer = isFetchingNextPage ? (
    <p className="flex items-center justify-center gap-2 py-3 text-xs text-muted-foreground">
      <Spinner className="size-3.5" />
      {dict.common.tableModeToggle.loading}
    </p>
  ) : isFetchNextPageError ? (
    <p className="py-3 text-center text-xs text-destructive">
      {dict.common.loadMoreError}
    </p>
  ) : !hasNextPage && itemCount > 0 && endLabel ? (
    <p className="py-3 text-center text-xs text-muted-foreground">{endLabel}</p>
  ) : null

  return (
    <Scroller
      ref={scrollRef}
      // Back từ cấp chi tiết mobile trả lại đúng chỗ đang cuộn (`scroll-memory.ts`).
      data-scroll-memory="list"
      className={cn("min-h-0 flex-1", className)}
    >
      {itemCount === 0
        ? (emptyState ?? (
            <EmptyState
              variant="list"
              title={dict.common.noData}
              className="rounded-lg border border-dashed bg-card px-4"
            />
          ))
        : children}
      {footer}
    </Scroller>
  )
}
