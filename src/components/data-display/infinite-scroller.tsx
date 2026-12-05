import { useRef, type RefObject, type ReactNode } from "react"

import { useInfiniteScroll } from "@/components/data-table/hooks/use-infinite-scroll"
import { Button } from "@/components/ui/button"
import { Scroller } from "@/components/ui/scroller"
import { Spinner } from "@/components/ui/spinner"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { EmptyState } from "./empty-state"

interface InfiniteScrollerProps {
  scrollContainerRef?: RefObject<HTMLElement | null>
  active?: boolean
  /** Số item đang hiển thị — quyết định empty state VÀ mốc "tự lấp đầy". */
  itemCount: number
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onFetchMore: () => void
  /**
   * Trang kế tải hỏng: hiện chữ báo lỗi kèm nút "Thử lại" gọi `onFetchMore`.
   * Cơ chế tự lấp đầy KHÔNG gọi lại sau lỗi vì số item không đổi
   * (`autoFilledAtRef`) — nhờ vậy không có vòng request liên tục, nhưng danh
   * sách ngắn tới mức chưa có thanh cuộn thì cũng không có sự kiện scroll nào
   * để tự thử lại. Thiếu nút là kẹt hẳn. Cuộn tới đáy vẫn tự gọi lại như cũ.
   */
  isFetchNextPageError?: boolean
  /** Dòng chốt khi đã tải hết, vd "Đã tải 37 / 37". */
  endLabel?: ReactNode
  /** px cách đáy để bắt đầu tải trang kế — mặc định khớp `useTableCore`. */
  threshold?: number
  className?: string
  /** Profile/header content remains visible when the list is empty. */
  beforeList?: ReactNode
  /** Scroller shadow size. Use zero for sticky profile headers. */
  size?: number
  children: ReactNode
  /** Thay `EmptyState` mặc định khi `itemCount === 0`. */
  emptyState?: ReactNode
}

/**
 * Danh sách dạng item cuộn vô hạn: `Scroller` + `useInfiniteScroll` của
 * `DataTableContainer` (`isScrollElement: true` vì gốc `Scroller` CHÍNH LÀ
 * phần tử `overflow-y-auto`). Tự tải trang kế khi cuộn gần đáy — không có nút
 * "Tải thêm"; nút duy nhất là "Thử lại" khi trang kế tải hỏng. Cùng khuôn
 * `InfiniteScroller` của Payment-DIP-web.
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
  scrollContainerRef,
  active = true,
  itemCount,
  hasNextPage,
  isFetchingNextPage,
  onFetchMore,
  isFetchNextPageError = false,
  endLabel,
  threshold,
  className,
  children,
  beforeList,
  size,
  emptyState,
}: InfiniteScrollerProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useInfiniteScroll({
    containerRef: scrollContainerRef ?? scrollRef,
    isScrollElement: true,
    enabled: active,
    hasNextPage,
    isFetchingNextPage,
    onFetchMore,
    threshold,
    rowCount: itemCount,
  })

  const content = (
    <>
      {beforeList}
      {itemCount === 0 ? (
        emptyState && beforeList ? (
          <div className="my-3">{emptyState}</div>
        ) : (
          (emptyState ?? (
            <EmptyState
              variant="list"
              title={m["common.noData"]()}
              className="rounded-lg border border-dashed bg-card px-4"
            />
          ))
        )
      ) : (
        children
      )}
      <InfiniteScrollFooter
        itemCount={itemCount}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        isFetchNextPageError={isFetchNextPageError}
        onFetchMore={onFetchMore}
        endLabel={endLabel}
      />
    </>
  )
  if (scrollContainerRef)
    return <div className={cn("space-y-3", className)}>{content}</div>
  return (
    <Scroller
      ref={scrollRef}
      size={size}
      data-scroll-memory="list"
      className={cn("-m-3 min-h-0 flex-1 space-y-3 p-3", className)}
    >
      {content}
    </Scroller>
  )
}

export function InfiniteScrollFooter({
  itemCount,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onFetchMore,
  endLabel,
}: Pick<
  InfiniteScrollerProps,
  | "itemCount"
  | "hasNextPage"
  | "isFetchingNextPage"
  | "isFetchNextPageError"
  | "onFetchMore"
  | "endLabel"
>) {
  return isFetchingNextPage ? (
    <p className="flex items-center justify-center gap-2 py-3 text-xs text-muted-foreground">
      <Spinner className="size-3.5" />
      {m["common.tableModeToggle.loading"]()}
    </p>
  ) : isFetchNextPageError ? (
    <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 py-3 text-xs">
      <p className="text-destructive">{m["common.loadMoreError"]()}</p>
      <Button type="button" variant="outline" onClick={() => onFetchMore()}>
        {m["common.errorRetry"]()}
      </Button>
    </div>
  ) : !hasNextPage && itemCount > 0 && endLabel ? (
    <p className="py-3 text-center text-xs text-muted-foreground">{endLabel}</p>
  ) : null
}
