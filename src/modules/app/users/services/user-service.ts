import axiosClient from "@/lib/api/axios"
import { ApiRequestError } from "@/lib/api/handle-api"
import { assertPagedEnvelope, rawApi } from "@/lib/api/raw-api"

import type {
  User,
  UserCreatePayload,
  UserListParams,
  UserListRawResponse,
} from "../types/user"
import type { IUserService } from "../types/user-service"

const BASE = "/users"
const AUTH_USERS = "/auth/users"

/** Khoá i18n — UI hiện qua `resolveErrorMessage`. */
const ERRORS = {
  LIST: "users.error.list",
  CREATE: "users.error.create",
} as const

function buildListParams(
  params: UserListParams
): Record<string, string | number> {
  const query: Record<string, string | number> = {
    pageNumber: Math.max(1, params.pageNumber),
    pageSize: Math.min(100, Math.max(1, params.pageSize)),
  }
  if (params.keyword) query["keyword"] = params.keyword
  if (params.sortBy) {
    query["sortBy"] = params.sortBy
    query["sortOrder"] = params.sortOrder ?? "desc"
  }
  return query
}

export const userService: IUserService = {
  async getList(params: UserListParams): Promise<UserListRawResponse> {
    const resp = await axiosClient
      .get(BASE, { params: buildListParams(params) })
      .catch((e) => {
        throw ApiRequestError.fromUnknown(e).withMessage(ERRORS.LIST)
      })
    return assertPagedEnvelope<User>(resp, ERRORS.LIST)
  },

  async create(payload: UserCreatePayload): Promise<{ userId: string }> {
    return rawApi<{ userId: string }>(
      axiosClient.post(AUTH_USERS, {
        username: payload.username,
        password: payload.password,
        fullName: payload.fullName,
        roles: [payload.role],
      }),
      ERRORS.CREATE
    )
  },
}
