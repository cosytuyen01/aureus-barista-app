import { ROLES } from "@/config/roles"
import { generateId } from "@/lib/id"
import { simulateLatency } from "@/lib/mock/mock-latency"
import { createMockStore } from "@/lib/mock/mock-store"

import type {
  User,
  UserCreatePayload,
  UserListParams,
  UserListRawResponse,
} from "../types/user"
import type { IUserService } from "../types/user-service"

/** Khoá lỗi tra theo `dict.users.error` — cùng cơ chế với service thật. */
const ERRORS = {
  USERNAME_TAKEN: "users.error.usernameTaken",
} as const

const LAST_NAMES = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ"]
const MIDDLE_NAMES = ["Văn", "Thị", "Minh", "Thu", "Đức", "Ngọc"]
const FIRST_NAMES = [
  "An",
  "Bình",
  "Chi",
  "Dũng",
  "Giang",
  "Hà",
  "Khánh",
  "Lan",
  "Nam",
  "Phúc",
  "Quân",
]

/** Hai tài khoản đầu trùng tài khoản mock đăng nhập, để danh sách khớp người đang dùng. */
function seedUsers(): User[] {
  const accounts: User[] = [
    {
      Id: "user-admin",
      Username: "admin",
      FullName: "Quản trị viên",
      IsActive: true,
      CreatedAt: "2026-01-05T08:00:00.000Z",
      Roles: [{ Code: ROLES.Admin, Name: ROLES.Admin }],
    },
    {
      Id: "user-member",
      Username: "user",
      FullName: "Người dùng mẫu",
      IsActive: true,
      CreatedAt: "2026-01-06T08:00:00.000Z",
      Roles: [{ Code: ROLES.User, Name: ROLES.User }],
    },
  ]

  // Sinh cố định, không random: ảnh chụp màn hình và test ổn định giữa các lần chạy.
  const generated = Array.from({ length: 22 }, (_, index): User => {
    const n = index + 1
    const role = n % 5 === 0 ? ROLES.Admin : ROLES.User

    return {
      Id: `user-${String(n).padStart(3, "0")}`,
      Username: `user${String(n).padStart(2, "0")}`,
      FullName: `${LAST_NAMES[n % LAST_NAMES.length]} ${MIDDLE_NAMES[n % MIDDLE_NAMES.length]} ${FIRST_NAMES[n % FIRST_NAMES.length]}`,
      IsActive: n % 7 !== 0,
      CreatedAt: new Date(Date.UTC(2026, 0, 6 + n, 8)).toISOString(),
      Roles: [{ Code: role, Name: role }],
    }
  })

  return [...accounts, ...generated]
}

const store = createMockStore<User>({
  seed: seedUsers,
  getKey: (user) => user.Id,
})

/** `generateId` không gắn tiền tố, nên ghép tay để id đọc được. */
function newUserId(): string {
  return `user-${generateId({ length: 10 })}`
}

/**
 * Bám đúng hành vi của `userService` (lọc keyword, sort, phân trang 1..100) để
 * đổi sang API không lộ khác biệt.
 */
export const userMockService: IUserService = {
  async getList(params: UserListParams): Promise<UserListRawResponse> {
    await simulateLatency()

    const keyword = params.keyword?.trim().toLowerCase()
    const sortBy = params.sortBy ?? "CreatedAt"
    const direction = params.sortOrder === "asc" ? 1 : -1
    const pageSize = Math.min(100, Math.max(1, params.pageSize))
    const pageNumber = Math.max(1, params.pageNumber)

    const rows = store
      .getAll()
      .filter(
        (user) =>
          !keyword ||
          user.Username.toLowerCase().includes(keyword) ||
          user.FullName.toLowerCase().includes(keyword)
      )
      .sort((a, b) => a[sortBy].localeCompare(b[sortBy], "vi") * direction)

    const start = (pageNumber - 1) * pageSize

    return {
      Success: true,
      Data: rows.slice(start, start + pageSize),
      Message: null,
      TotalItem: rows.length,
    }
  },

  async create(payload: UserCreatePayload): Promise<{ userId: string }> {
    await simulateLatency()

    const username = payload.username.trim()
    const taken = store
      .getAll()
      .some((user) => user.Username.toLowerCase() === username.toLowerCase())

    if (taken) throw new Error(ERRORS.USERNAME_TAKEN)

    const user: User = {
      Id: newUserId(),
      Username: username,
      FullName: payload.fullName.trim(),
      IsActive: true,
      CreatedAt: new Date().toISOString(),
      Roles: [{ Code: payload.role, Name: payload.role }],
    }

    store.insert([user], "start")
    return { userId: user.Id }
  },
}