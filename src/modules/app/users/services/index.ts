import { APP_USE_MOCK } from "@/config/env"

import { userMockService } from "../mocks/user-mock-service"
import type { IUserService } from "../types/user-service"
import { userService } from "./user-service"

/** Điểm duy nhất chọn mock hay API của module — hook chỉ import `userServices`. */
export const userServices: IUserService = APP_USE_MOCK
  ? userMockService
  : userService

export { userService } from "./user-service"