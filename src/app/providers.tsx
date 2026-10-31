"use client"

import { useState, type ReactNode } from "react"
import NextTopLoader from "nextjs-toploader"
import { QueryClientProvider } from "@tanstack/react-query"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import { ThemeProvider } from "@/components/theme-provider"
import { TableLocalizationBridge } from "@/app/providers/table-localization-bridge"
import { AppNotifyLocaleBridge, notifyError } from "@/components/feedback/app-notify"
import { APP_SHOW_ERROR_DETAILS } from "@/config/env"
import type { ApiRequestError } from "@/lib/api/handle-api"
import { getActiveDictionary, LocaleProvider } from "@/lib/i18n/context"
import { createBrowserQueryClient } from "@/lib/query/query-client"
import type { Locale } from "@/lib/i18n/types"
import { TooltipProvider } from "@/components/ui/tooltip"

const BACKGROUND_REFETCH_TOAST_ID = "query-background-refetch-error"

/**
 * Một toast chung cho mọi query refetch hỏng — BE sập thì cả loạt query lỗi
 * cùng lúc, id cố định để chúng gộp lại thay vì xếp chồng.
 */
function notifyBackgroundRefetchError(error: ApiRequestError) {
  const copy = getActiveDictionary().errors.backgroundRefetch
  notifyError({
    id: BACKGROUND_REFETCH_TOAST_ID,
    title: copy.title,
    description: copy.description,
    errorCode: APP_SHOW_ERROR_DETAILS ? error.code : undefined,
  })
}

/**
 * Provider gốc phía client.
 *
 * QueryClient tạo trong `useState` để mỗi cây React giữ một instance —
 * tránh việc lần render đầu trên server dùng chung cache giữa các request.
 */
export function Providers({
  children,
  initialLocale,
}: {
  children: ReactNode
  initialLocale?: Locale
}) {
  const [queryClient] = useState(() =>
    createBrowserQueryClient({ onBackgroundError: notifyBackgroundRefetchError })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>
        <NextTopLoader
          color="var(--primary, oklch(0.618 0.141 128.4))"
          height={2}
          showSpinner={false}
          shadow={false}
          crawlSpeed={200}
          speed={400}
          easing="ease"
        />
        <LocaleProvider initialLocale={initialLocale}>
          <AppNotifyLocaleBridge />
          {/* Bên trong LocaleProvider — bridge đọc locale hiện tại rồi bơm
              dictionary của cụm bảng xuống context, để `data-table`/`table`
              không phải import `@/lib/i18n`. */}
          <TableLocalizationBridge>
            <ThemeProvider>
              <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
            </ThemeProvider>
          </TableLocalizationBridge>
        </LocaleProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  )
}
