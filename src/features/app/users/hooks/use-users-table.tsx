import {
  useServerTable,
  type ServerTableProps,
  type TableColumnHandlers,
} from "@/hooks/table/use-server-table"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"

import { useUserColumns } from "../lib/user-columns"
import {
  USERS_TABLE_SETTINGS,
  usersTableKit,
} from "../lib/users-table-settings"
import type { User } from "../types/user"

export type UsersTable = TableCoreInstance<User>

/** Không có "Cấu hình bảng" nên không có gì để ghi khi bảng đổi cột. */
const NO_COLUMN_HANDLERS: TableColumnHandlers = {
  onColumnSizingChange: () => {},
  onColumnPinningChange: () => {},
  onColumnVisibilityChange: () => {},
}

/**
 * Bảng Người dùng desktop: phân trang + sort phía server qua `useServerTable`
 * (cùng khuôn bảng Nông hộ). Cố ý không có "Cấu hình bảng" theo yêu cầu người
 * dùng — cấu hình cột cố định (`USERS_TABLE_SETTINGS`), tắt kéo rộng / ẩn cột.
 */
export function useUsersTable(
  props: Omit<ServerTableProps<User>, "settings" | "columnHandlers">
): UsersTable {
  const columns = useUserColumns()

  return useServerTable({
    ...props,
    settings: USERS_TABLE_SETTINGS,
    columnHandlers: NO_COLUMN_HANDLERS,
    columns,
    kit: usersTableKit,
    getRowId: (row) => row.Id,
    overrides: {
      enableRowActions: false,
      enableRowSelection: false,
      enableTableSettings: false,
      enableDensityToggle: false,
      enableFullScreenToggle: false,
      enableColumnVisibilityToggle: false,
      enableColumnFilterToggle: false,
      enableHiding: false,
      enableColumnResizing: false,
    },
  })
}
