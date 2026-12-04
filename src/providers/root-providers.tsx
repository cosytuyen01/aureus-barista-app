import { Fragment, type ReactNode } from "react"

import { DateSelectorLocalizationBridge } from "@/providers/date-selector-localization-bridge"
import { TableLocalizationBridge } from "@/providers/table-localization-bridge"
import {
  AppNotifyLocaleBridge,
  notifyError,
} from "@/components/feedback/app-notify"
import { RouterProgressBar } from "@/components/feedback/router-progress-bar"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { APP_SHOW_ERROR_DETAILS } from "@/config/env"
import type { ApiRequestError } from "@/lib/api/handle-api"
import { useLocale } from "@/lib/i18n/locale"
import { m } from "@/lib/i18n/messages"

const BACKGROUND_REFETCH_TOAST_ID = "query-background-refetch-error"

/**
 * One shared toast for every failed background refetch: when the backend is
 * down many queries fail together, and a fixed id merges them into one.
 */
export function notifyBackgroundRefetchError(error: ApiRequestError) {
  notifyError({
    id: BACKGROUND_REFETCH_TOAST_ID,
    title: m["errors.backgroundRefetch.title"](),
    description: m["errors.backgroundRefetch.description"](),
    errorCode: APP_SHOW_ERROR_DETAILS ? error.code : undefined,
  })
}

/**
 * Client provider tree for TanStack Start. The QueryClient is owned by the
 * router (`setupRouterSsrQueryIntegration` provides it), so no
 * `QueryClientProvider` lives here.
 */
export function RootProviders({ children }: { children: ReactNode }) {
  const locale = useLocale()

  return (
    <>
      <RouterProgressBar />
      {/* Paraglide messages are plain functions, not context consumers: keying
          the tree by locale re-renders every message after `switchLocale`. */}
      <Fragment key={locale}>
        <AppNotifyLocaleBridge />
        <TableLocalizationBridge>
          <DateSelectorLocalizationBridge>
            <ThemeProvider>
              <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
            </ThemeProvider>
          </DateSelectorLocalizationBridge>
        </TableLocalizationBridge>
      </Fragment>
    </>
  )
}
