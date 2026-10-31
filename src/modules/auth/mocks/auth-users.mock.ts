import { ROLES } from "@/config/roles"
import type { UserProfile } from "../types"

/**
 * Tài khoản mock — mỗi vai trò một tài khoản để thử phân quyền khi chưa có
 * backend. Hình dạng bám `docs/api/api-auth.md`, nên tắt cờ mock chỉ đổi
 * nguồn dữ liệu. Mật khẩu để trần vì đây là dữ liệu demo.
 */
export type MockUser = {
  userId: string
  username: string
  password: string
  email: string
  fullName: string
  roles: string[]
}

const MOCK_USERS: readonly MockUser[] = [
  {
    userId: "user-admin",
    username: "admin",
    password: "Admin@123",
    email: "admin@example.com",
    fullName: "Quản trị viên",
    roles: [ROLES.Admin],
  },
  {
    userId: "user-member",
    username: "user",
    password: "User@123",
    email: "user@example.com",
    fullName: "Người dùng mẫu",
    roles: [ROLES.User],
  },
]

/** Khớp theo username hoặc email, không phân biệt hoa thường. */
export function findMockUser(identifier: string): MockUser | undefined {
  const key = identifier.trim().toLowerCase()
  return MOCK_USERS.find((user) => user.username === key || user.email === key)
}

export function findMockUserById(userId: string): MockUser | undefined {
  return MOCK_USERS.find((user) => user.userId === userId)
}

export function toUserProfile(user: MockUser): UserProfile {
  return {
    userId: user.userId,
    username: user.username,
    roles: user.roles,
    fullName: user.fullName,
    email: user.email,
    avatarUrl: null,
  }
}
