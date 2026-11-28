import type { BaseTableSettings } from "@/components/table/settings"
import { createTableSettingsKit } from "@/lib/table/table-settings-kit"

/**
 * Cột bảng Người dùng — nguồn duy nhất cho id / kích thước và map sort phía
 * server. `id` trùng `id` cột trong `user-columns.tsx`.
 *
 * Màn này cố ý KHÔNG có "Cấu hình bảng" (người dùng đã chốt): bảng luôn vẽ
 * theo `USERS_TABLE_SETTINGS`, không đọc/ghi prefs.
 */
export const USERS_COLUMN_SPECS = [
  { id: "username", size: 200, minSize: 140, maxSize: 300 },
  { id: "fullName", size: 240, minSize: 160, maxSize: 360 },
  { id: "roles", size: 220, minSize: 140, maxSize: 360 },
  { id: "IsActive", size: 140, minSize: 110, maxSize: 200 },
  { id: "CreatedAt", size: 140, minSize: 110, maxSize: 200 },
] as const

export const usersTableKit = createTableSettingsKit(USERS_COLUMN_SPECS, {
  pinLeft: [],
  prefsKeyPrefix: "users-list",
  /** id cột → `sortBy` của `GET /users` — ba field BE sort được (`USER_SORT_FIELDS`). */
  sortFields: {
    username: "Username",
    fullName: "FullName",
    CreatedAt: "CreatedAt",
  },
})

/** Cấu hình cố định — không có prefs vì màn không có "Cấu hình bảng". */
export const USERS_TABLE_SETTINGS: BaseTableSettings = usersTableKit.defaults()
