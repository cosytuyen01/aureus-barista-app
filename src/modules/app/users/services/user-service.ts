import { toApiRequestError } from "@/lib/api/handle-api"
import { assertPagedEnvelope } from "@/lib/api/raw-api"
import { callServerFn } from "@/lib/api/server-fn-call"

import { createUserFn, listUsersFn } from "../server/user-functions"
import type {
  User,
  UserCreatePayload,
  UserListParams,
  UserListRawResponse,
} from "../types/user"
import type { IUserService } from "../types/user-service"

/** Khoá i18n — UI hiện qua `resolveErrorMessage`. */
const ERRORS = {
  LIST: "users.error.list",
  CREATE: "users.error.create",
} as const

/** API adapter: server functions call the backend with the session cookie. */
export const userService: IUserService = {
  async getList(params: UserListParams): Promise<UserListRawResponse> {
    const resp = await callServerFn(
      () => listUsersFn({ data: params }),
      "GET /users"
    ).catch((e) => {
      throw toApiRequestError(e).withMessage(ERRORS.LIST)
    })
    return assertPagedEnvelope<User>(resp, ERRORS.LIST)
  },

  async create(payload: UserCreatePayload): Promise<{ userId: string }> {
    return callServerFn(
      () => createUserFn({ data: payload }),
      "POST /auth/users"
    ).catch((e) => {
      const apiError = toApiRequestError(e)
      throw apiError.message ? apiError : apiError.withMessage(ERRORS.CREATE)
    })
  },
}
