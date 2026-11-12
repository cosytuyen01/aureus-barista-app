import axios from "axios"
import {
  refreshAccessToken,
  redirectToLogin,
} from "@/features/auth/services/auth-session-refresh"
import { clearSession } from "@/features/auth/lib/auth-token"
import { APP_API_BASE_URL } from "@/config/env"
import { ApiRequestError } from "@/lib/api/handle-api"

// ============================================================================
// AXIOS PUBLIC INTERCEPTOR
// ============================================================================
const axiosPublic = axios.create({
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
})

axiosPublic.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(ApiRequestError.fromUnknown(error))
)

// ============================================================================
// AXIOS CLIENT INTERCEPTOR
// ============================================================================
const axiosClient = axios.create({
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
})

axiosClient.interceptors.request.use((config) => {
  // 1. Tự động chèn /api/proxy. Nếu URL người dùng truyền vào chưa có prefix "/api/"
  // (ví dụ: '/zones/tree') thì hệ thống tự động chèn proxy vào trước
  if (config.url && !config.url.startsWith("/api/")) {
    config.url = `${APP_API_BASE_URL}${config.url.startsWith("/") ? "" : "/"}${config.url}`
  }

  // `/dev/*` needs `X-Dev-Secret`; the proxy route adds it on the server, so
  // the secret never reaches the browser.
  return config
})

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status

    if (status === 401 && !originalRequest._retry) {
      // Đánh dấu request này đã được retry
      originalRequest._retry = true

      // Refresh is a server function (`refreshFn`), never an axios request, so
      // this interceptor cannot loop on it. `refreshInFlight` collapses
      // concurrent 401s into one refresh call.
      const refreshed = await refreshAccessToken()

      if (!refreshed) {
        // Refresh token lỗi -> xoá cookie và logout
        clearSession()
        redirectToLogin()
        return Promise.reject(error)
      }

      try {
        // Có token mới -> gọi lại API bị lỗi
        return await axiosClient(originalRequest)
      } catch (retryError: any) {
        // Nếu nhận token mới và chạy lại api vẫn bị lỗi 401 thì xoá cookie logout luôn
        if (retryError.response?.status === 401) {
          clearSession()
          redirectToLogin()
        }
        return Promise.reject(retryError)
      }
    }

    return Promise.reject(ApiRequestError.fromUnknown(error))
  }
)

export { axiosPublic }

export default axiosClient
