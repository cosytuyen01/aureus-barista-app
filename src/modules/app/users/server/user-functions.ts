import { createServerFn } from "@tanstack/react-start"
import * as z from "zod"

import { callBackend, toServerResult } from "@/lib/api/backend-client.server"
import type { ServerResult } from "@/lib/api/handle-api"

import {
  USER_SORT_FIELDS,
  type UserListParams,
  type UserListRawResponse,
} from "../types/user"

const listUsersInput = z.object({
  pageNumber: z.number().int(),
  pageSize: z.number().int(),
  keyword: z.string().max(200).optional(),
  sortBy: z.enum(USER_SORT_FIELDS).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
})

const createUserInput = z.object({
  username: z.string().min(1).max(256),
  password: z.string().min(1).max(1024),
  fullName: z.string().min(1).max(256),
  role: z.string().min(1).max(64),
})

/** Query for `GET /users` (docs/api/api-users.md): clamped page, optional filters. */
export function buildUserListQuery(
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

/** Runs with the caller's own token; no session means 401, as the proxy did. */
export const listUsersFn = createServerFn({ method: "GET" })
  .validator(listUsersInput)
  .handler(
    ({ data }): Promise<ServerResult<UserListRawResponse>> =>
      toServerResult(() =>
        callBackend<UserListRawResponse>({
          method: "GET",
          path: "/users",
          query: buildUserListQuery(data),
        })
      )
  )

export const createUserFn = createServerFn({ method: "POST" })
  .validator(createUserInput)
  .handler(
    ({ data }): Promise<ServerResult<{ userId: string }>> =>
      toServerResult(() =>
        callBackend<{ userId: string }>({
          method: "POST",
          path: "/auth/users",
          body: {
            username: data.username,
            password: data.password,
            fullName: data.fullName,
            roles: [data.role],
          },
        })
      )
  )
