import axios from "axios"
import {
  refreshAccessToken,
  redirectToLogin,
} from "@/modules/auth/services/auth-session-refresh"
import { clearSession } from "@/modules/auth/lib/auth-token"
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
    const proxyBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/proxy"
    config.url = `${proxyBase}${config.url.startsWith("/") ? "" : "/"}${config.url}`
  }

  // 2. TỰ ĐỘNG chèn Header dev nếu URL chứa path '/dev/'
  if (config.url?.includes("/dev/")) {
    const secret = process.env.NEXT_PUBLIC_DEV_SECRET?.trim()
    if (secret) {
      config.headers["X-Dev-Secret"] = secret
    }
  }
  return config
})

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status

    // Chặn vòng lặp vô hạn nếu chính API refresh-token bị lỗi
    if (originalRequest.url?.includes("/api/auth/refresh")) {
      clearSession()
      redirectToLogin()
      return Promise.reject(error)
    }

    if (status === 401 && !originalRequest._retry) {
      // Đánh dấu request này đã được retry
      originalRequest._retry = true

      // refreshAccessToken đã được implement pattern `refreshInFlight` (promise caching)
      // nên nếu nhiều API gọi đồng thời, nó chỉ gọi fetch('/api/auth/refresh') 1 lần.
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
