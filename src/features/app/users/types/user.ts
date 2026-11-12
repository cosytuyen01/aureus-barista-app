import type { PagedEnvelope } from "@/lib/api/raw-api"

/**
 * Wire types phản ánh response PascalCase của `GET /users`
 * (`PaginatedResponse<UserListItem>` trong BE).
 */

/** Vai trò HỆ THỐNG của tài khoản (`user_roles`). */
export interface UserRoleInfo {
  Code: string
  Name: string
}

export interface User {
  Id: string
  Username: string
  FullName: string
  IsActive: boolean
  CreatedAt: string
  Roles: UserRoleInfo[]
}

export const USER_SORT_FIELDS = ["CreatedAt", "FullName", "Username"] as const
export type UserSortField = (typeof USER_SORT_FIELDS)[number]
export type UserSortOrder = "asc" | "desc"

export interface UserListParams {
  pageNumber: number
  pageSize: number
  keyword?: string
  sortBy?: UserSortField
  sortOrder?: UserSortOrder
}

export type UserListRawResponse = PagedEnvelope<User>

export interface UserCreatePayload {
  username: string
  password: string
  fullName: string
  role: string
}

/** Tài khoản vừa tạo — để caller làm bước kế. */
export interface CreatedUser {
  userId: string
  fullName: string
  role: string
}