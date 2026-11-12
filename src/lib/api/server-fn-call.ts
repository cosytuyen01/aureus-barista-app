import { clearSession } from "@/features/auth/lib/auth-token"
import {
  redirectToLogin,
  refreshAccessToken,
} from "@/features/auth/services/auth-session-refresh"

import { toApiRequestError, type ServerResult } from "./handle-api"

async function attempt<T>(
  call: () => Promise<ServerResult<T>>,
  endpoint: string
): Promise<ServerResult<T>> {
  try {
    return await call()
  } catch (error) {
    throw toApiRequestError(error, endpoint)
  }
}

/**
 * Client side of a data server function. Mirrors the axios interceptor: a 401
 * refreshes the session once (single-flight) and retries; a second 401 or a
 * failed refresh signs the user out. On the server (SSR loaders) there is no
 * refresh: the error goes to the caller.
 */
export async function callServerFn<T>(
  call: () => Promise<ServerResult<T>>,
  endpoint: string
): Promise<T> {
  const first = await attempt(call, endpoint)
  if (first.ok) return first.data

  if (first.error.status !== 401 || typeof window === "undefined") {
    throw toApiRequestError(first.error, endpoint)
  }

  if (!(await refreshAccessToken())) {
    clearSession()
    redirectToLogin()
    throw toApiRequestError(first.error, endpoint)
  }

  const retry = await attempt(call, endpoint)
  if (retry.ok) return retry.data
  if (retry.error.status === 401) {
    clearSession()
    redirectToLogin()
  }
  throw toApiRequestError(retry.error, endpoint)
}
