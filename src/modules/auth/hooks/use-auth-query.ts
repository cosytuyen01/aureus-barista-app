"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@/lib/navigation"
import notify from "@/components/feedback/app-notify"
import { useT } from "@/lib/i18n"
import { authKeys } from "../constants"
import { authService } from "../services/auth-service"
import {
  clearRememberedLogin,
  clearSession,
  setRememberedLogin,
} from "../lib/auth-token"
import type {
  AuthLoginParams,
  LoginSession,
  UserProfile,
} from "../types"
import { APP_ROUTES } from "@/config/routes"

const PROFILE_STALE_TIME = 5 * 60 * 1000

/** Hồ sơ người dùng. Vai trò để render đã có từ server session — hook này bổ sung tên/email/avatar. */
export function useMe(enabled = true) {
  return useQuery<UserProfile | null>({
    queryKey: authKeys.me,
    queryFn: async () => {
      const profile = (await authService.getMe()).data

      return profile ?? null
    },
    enabled,
    staleTime: PROFILE_STALE_TIME,
    retry: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation<
    LoginSession | null,
    Error,
    AuthLoginParams & { rememberUsername?: boolean }
  >({
    mutationKey: [...authKeys.all, "LOGIN"],
    mutationFn: async ({ rememberUsername, ...params }) => {
      const result = await authService.login(params)

      // Chỉ nhớ tên đăng nhập — mật khẩu không bao giờ lưu ở client.
      if (rememberUsername) setRememberedLogin(params.username)
      else clearRememberedLogin()

      return result.data ?? null
    },
    onSuccess: () => {
      // Cookie do route BFF đặt; xoá cache cũ để layout đọc lại phiên mới.
      queryClient.removeQueries({ queryKey: authKeys.all })
      router.refresh()
    },
  })
}

/**
 * Đăng xuất dùng chung cho mọi lối ra (menu tài khoản, màn bị từ chối truy cập…)
 * — toast đặt ở cấp hook để mọi nơi báo giống nhau và vẫn chạy khi component
 * gọi đã unmount do điều hướng về login.
 */
export function useLogout() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { dict } = useT()
  const d = dict.auth.session

  return useMutation<void, Error, void>({
    mutationKey: [...authKeys.all, "LOGOUT"],
    mutationFn: () => authService.logout(),
    onSuccess: () => notify.info({ title: d.loggedOut }),
    onError: () => notify.error({ title: d.logoutFailed }),
    // Dùng onSettled: đăng xuất phía client phải xảy ra kể cả khi route lỗi.
    onSettled: () => {
      clearSession()
      queryClient.clear()
      router.replace(APP_ROUTES.login)
      router.refresh()
    },
  })
}
