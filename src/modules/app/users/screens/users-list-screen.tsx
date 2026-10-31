"use client"

/**
 * Màn Người dùng — thuần lắp ráp, màn list chuẩn của template:
 *
 *   URL (nuqs)        → pageNumber / pageSize / keyword / sortBy / sortOrder
 *   useUsersListData  → paginated cho desktop, infinite cho mobile
 *
 * Mọi thay đổi filter đi qua MỘT cửa `handleFiltersChange`: đổi filter nào
 * cũng về trang 1, trừ khi patch tự chỉ định trang (phân trang).
 */

import { useCallback } from "react"
import { useQueryStates } from "nuqs"

import { ScreenForbidden, ScreenQueryError } from "@/components/feedback"
import { ROLES } from "@/config/roles"
import { useBreakpoint } from "@/hooks/use-breakpoint"
import { useLastPageGuard } from "@/hooks/use-last-page-guard"
import { useListEmptyState } from "@/hooks/use-list-empty-state"
import { useT } from "@/lib/i18n"
import { useAuthSession } from "@/modules/auth"

import { UserCreateSheet } from "../components/user-create-sheet"
import { UsersListDesktop } from "../components/users-list-desktop"
import { UsersListMobile } from "../components/users-list-mobile"
import { useUsersListData } from "../hooks/use-users-list-data"
import {
  usersClearedFilters,
  usersFilterParsers,
  type UsersFilterPatch,
} from "../schemas/users-filter-schema"

export function UsersListScreen() {
  const { dict } = useT()
  const title = dict.users.title
  const { session } = useAuthSession()
  // Ma trận tạo user (`CREATABLE_ROLES`) phủ đúng tập vai trò được xem màn này,
  // nên ai vào được cũng có nút Thêm — form tự lọc vai trò được chọn.
  const canView = session.primaryRole === ROLES.Admin
  // `ProtectedShell` chỉ vẽ trang sau khi mount, nên `isMobile` đã đúng ngay
  // render đầu — không bắn nhầm nhánh paginated trên mobile.
  const { isMobile } = useBreakpoint()
  const [filters, setFilters] = useQueryStates(usersFilterParsers, {
    history: "replace",
  })

  const list = useUsersListData(
    {
      keyword: filters.keyword || undefined,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    },
    { pageNumber: filters.pageNumber, pageSize: filters.pageSize },
    isMobile ? "infinite" : "paginated",
    canView
  )

  const handleFiltersChange = useCallback(
    (patch: UsersFilterPatch) => void setFilters({ pageNumber: 1, ...patch }),
    [setFilters]
  )

  // Màn này không có nhánh rỗng thật thay cả màn — chỉ cần nút xoá lọc cho
  // rỗng do tìm kiếm.
  const { clearFilters } = useListEmptyState({
    list,
    clearedFilters: usersClearedFilters,
    filters,
    onFiltersChange: handleFiltersChange,
  })

  // Trang vượt `pageCount` (BE trả rỗng nhưng `TotalItem > 0`) → về trang cuối.
  useLastPageGuard({
    isMobile,
    list,
    pageNumber: filters.pageNumber,
    setPageNumber: (pageNumber) => void setFilters({ pageNumber }),
  })

  if (!canView) return <ScreenForbidden title={title} />

  // Chỉ chặn màn khi chưa có dữ liệu nào; refetch nền hỏng thì giữ danh sách.
  if (list.error && !list.isLoading && list.items.length === 0)
    return <ScreenQueryError title={title} error={list.error} />

  return (
    <>
      <UserCreateSheet onCreated={() => void setFilters({ pageNumber: 1 })} />

      {isMobile ? (
        <UsersListMobile
          items={list.items}
          totalItem={list.totalItem}
          isLoading={list.isLoading}
          isFetching={list.isFetching}
          isFetchingNextPage={list.isFetchingNextPage}
          isFetchNextPageError={list.isFetchNextPageError}
          hasNextPage={list.hasNextPage}
          onFetchMore={list.fetchNextPage}
          onRefetch={list.refetch}
          keyword={filters.keyword}
          sortBy={filters.sortBy}
          sortOrder={filters.sortOrder}
          onFiltersChange={handleFiltersChange}
          onClearFilters={clearFilters}
        />
      ) : (
        <UsersListDesktop
          items={list.items}
          isLoading={list.isLoading}
          isFetching={list.isFetching}
          onRefetch={list.refetch}
          pageCount={list.pageCount}
          pageIndex={Math.max(filters.pageNumber - 1, 0)}
          pageSize={filters.pageSize}
          keyword={filters.keyword}
          sortBy={filters.sortBy}
          sortOrder={filters.sortOrder}
          onFiltersChange={handleFiltersChange}
          onClearFilters={clearFilters}
        />
      )}
    </>
  )
}

export default UsersListScreen
