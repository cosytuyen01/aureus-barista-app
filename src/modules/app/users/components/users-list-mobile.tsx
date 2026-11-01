/**
 * Danh sách người dùng — bản mobile, chế độ infinite. Tiêu đề + toolbar
 * (tìm kiếm, sắp xếp) đứng yên, chỉ `InfiniteScroller` cuộn và tự tải trang kế
 * khi gần đáy — không có nút "Tải thêm".
 */

import { useCallback } from "react"

import {
  AppListGroup,
  AppListItem,
  BadgeStatus,
  EmptyState,
  FilteredEmptyState,
  InfiniteScroller,
} from "@/components/data-display"
import SearchInput from "@/components/data-entry/search-input"
import { SkeletonListItem } from "@/components/feedback/app-skeleton"
import { ButtonAdd, RefreshButton } from "@/components/general"
import { MobilePageShell } from "@/components/layout/mobile-page-shell"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RoleBadge } from "@/components/data-display/role-badge"

import { formatUserDate } from "../lib/user-format"
import type {
  UserSortField,
  UserSortOrder,
  UsersFilterPatch,
} from "../schemas/users-filter-schema"
import { useUsersContext } from "../stores/users-store"
import type { User } from "../types/user"
import { m, lookupMessage } from "@/lib/i18n/messages";

interface UsersListMobileProps {
  items: User[]
  totalItem: number
  isLoading: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  hasNextPage: boolean
  onFetchMore: () => void
  onRefetch: () => void
  keyword: string
  sortBy: UserSortField
  sortOrder: UserSortOrder
  onFiltersChange: (patch: UsersFilterPatch) => void
  /** Có khi đang lọc — rỗng thì hiện `FilteredEmptyState` kèm nút xoá lọc. */
  onClearFilters?: () => void
}

type SortOptionValue = `${UserSortField}:${UserSortOrder}`

const SORT_OPTIONS = [
  { value: "CreatedAt:desc", key: "newest" },
  { value: "CreatedAt:asc", key: "oldest" },
  { value: "FullName:asc", key: "nameAsc" },
  { value: "FullName:desc", key: "nameDesc" },
  { value: "Username:asc", key: "usernameAsc" },
] as const satisfies ReadonlyArray<{ value: SortOptionValue; key: string }>

export function UsersListMobile({
  items,
  totalItem,
  isLoading,
  isFetching,
  isFetchingNextPage,
  isFetchNextPageError,
  hasNextPage,
  onFetchMore,
  onRefetch,
  keyword,
  sortBy,
  sortOrder,
  onFiltersChange,
  onClearFilters,
}: UsersListMobileProps) {
  const openModal = useUsersContext((s) => s.openModal)

  const handleKeywordChange = useCallback(
    (next: string) => onFiltersChange({ keyword: next }),
    [onFiltersChange]
  )

  const handleSortChange = (next: string) => {
    const [field, order] = next.split(":") as [UserSortField, UserSortOrder]
    onFiltersChange({ sortBy: field, sortOrder: order })
  }

  return (
    <MobilePageShell
      fillHeight
      title={m["users.title"]()}
      actions={
        <>
          <RefreshButton loading={isFetching} onClick={onRefetch} />
          <ButtonAdd disabled={isLoading} onClick={() => openModal("CREATE")}>
            {m["users.actions.add"]()}
          </ButtonAdd>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        <div className="flex shrink-0 items-center gap-2">
          <SearchInput
            value={keyword}
            onChange={handleKeywordChange}
            placeholder={m["users.search.placeholder"]()}
            className="w-auto min-w-0 flex-1"
          />
          <Select
            value={`${sortBy}:${sortOrder}`}
            onValueChange={handleSortChange}
          >
            <SelectTrigger
              className="h-9 w-36 shrink-0"
              aria-label={m["users.sort.label"]()}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {lookupMessage(`users.sort.${opt.key}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <SkeletonListItem items={6} />
        ) : (
          <InfiniteScroller
            itemCount={items.length}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isFetchNextPageError={isFetchNextPageError}
            onFetchMore={onFetchMore}
            endLabel={m["users.loaded"]({
              fetched: String(items.length),
              total: String(totalItem),
            })}
            emptyState={
              onClearFilters ? (
                <FilteredEmptyState
                  onClearFilters={onClearFilters}
                  surface="dashed"
                />
              ) : (
                <EmptyState
                  variant="list"
                  title={m["users.empty.none"]()}
                  surface="dashed"
                />
              )
            }
            className="pb-28"
          >
            <AppListGroup>
              {items.map((user) => (
                <AppListItem
                  key={user.Id}
                  icon="UserCircleIcon"
                  tone="primary"
                  title={user.FullName}
                  description={
                    <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="truncate font-mono">
                        @{user.Username}
                      </span>
                      {user.Roles?.map((role) => (
                        <RoleBadge key={role.Code} code={role.Code} />
                      ))}
                    </span>
                  }
                  meta={formatUserDate(user.CreatedAt)}
                  trailing={
                    <BadgeStatus status={user.IsActive ? "ACTIVE" : "INACTIVE"}>
                      {user.IsActive ? m["users.status.active"]() : m["users.status.inactive"]()}
                    </BadgeStatus>
                  }
                />
              ))}
            </AppListGroup>
          </InfiniteScroller>
        )}
      </div>
    </MobilePageShell>
  )
}
