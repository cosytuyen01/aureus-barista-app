"use client";

import {
  keepPreviousData,
  MutationCache,
  QueryCache,
  QueryClient,
  type DefaultOptions,
} from "@tanstack/react-query";
import { ApiRequestError } from "@/lib/api/handle-api";
import { reportError } from "@/lib/monitoring/report-error";

// Browser-only QueryClient instance
let browserQueryClient: QueryClient | null = null;

// Module-specific cache durations
export const CACHE_DURATIONS = {
  // Lookup/Catalog - rarely change, load once
  LOOKUP: { staleTime: Infinity, gcTime: Infinity },
  // User Data - moderate change frequency
  USER_DATA: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 30 },
  // Dashboard/Metrics - change frequently
  DASHBOARD: { staleTime: 1000 * 30, gcTime: 1000 * 60 * 10 },
} as const;

export type CacheDurationType = keyof typeof CACHE_DURATIONS;

/** Paginated admin list queries — retain rows while fetching next page/filter. */
export const LIST_QUERY_DEFAULTS = {
  placeholderData: keepPreviousData,
} as const;

const MAX_TRANSIENT_RETRIES = 2;

/**
 * Chỉ retry lỗi thoáng qua (5xx, mất mạng). 4xx gọi lại bao nhiêu lần cũng ra
 * cùng kết quả, chỉ bắt người dùng chờ thêm. Hai lần (cách 1s rồi 2s) đủ để lỗi
 * chớp nhoáng của BE không lên tới giao diện.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_TRANSIENT_RETRIES) return false;
  const { kind } = ApiRequestError.fromUnknown(error);
  return kind === "server" || kind === "network";
}

const DEFAULT_OPTIONS: DefaultOptions = {
  queries: {
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 10,
    retry: shouldRetryQuery,
    refetchOnWindowFocus: true,
    refetchOnReconnect: "always",
  },
  mutations: {
    retry: 0,
  },
};

const resourceOf = (key: readonly unknown[] | undefined) => String(key?.[0] ?? "unknown");

export interface QueryErrorHandlers {
  /**
   * Refetch nền hỏng trong khi cache vẫn còn dữ liệu — màn hình giữ dữ liệu cũ,
   * chỉ nên báo nhẹ. Lỗi lúc CHƯA có dữ liệu thì screen tự chặn bằng `ScreenQueryError`.
   */
  onBackgroundError?: (error: ApiRequestError) => void;
}

function createBrowserQueryClient(handlers: QueryErrorHandlers = {}): QueryClient {
  if (!browserQueryClient) {
    browserQueryClient = new QueryClient({
      defaultOptions: DEFAULT_OPTIONS,
      // Callback cấp cache chạy MỘT lần cho mỗi lượt query hỏng (sau khi hết
      // retry) — không nhân lên theo số component đang dùng query đó.
      queryCache: new QueryCache({
        onError: (error, query) => {
          reportError(error, { source: "query", resource: resourceOf(query.queryKey) });
          if (query.state.data !== undefined) {
            handlers.onBackgroundError?.(ApiRequestError.fromUnknown(error));
          }
        },
      }),
      // Chỉ ghi nhận — toast lỗi mutation do nơi gọi tự hiện theo ngữ cảnh thao tác.
      mutationCache: new MutationCache({
        onError: (error, _variables, _onMutateResult, mutation) => {
          reportError(error, {
            source: "mutation",
            resource: resourceOf(mutation.options.mutationKey),
          });
        },
      }),
    });
  }
  return browserQueryClient;
}

// Server-side QueryClient - new instance per request (SSR safe)
export function createServerQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: DEFAULT_OPTIONS });
}

export { createBrowserQueryClient };
