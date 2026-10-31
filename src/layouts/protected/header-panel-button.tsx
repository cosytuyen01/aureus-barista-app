"use client"

import type { ReactNode } from "react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { AppHugeIcon, ButtonApp, type IconName } from "@/components/general"
import { Button } from "@/components/ui/button"
import { AppTooltip } from "@/components/data-display"
import { cn } from "@/lib/utils"

/**
 * Nút icon trong header, mở panel Popover, có chấm đếm khi count > 0.
 * Dùng chung cho chuông thông báo và hộp thư duyệt.
 */
export function HeaderPanelButton({
  icon,
  label,
  count = 0,
  title,
  children,
  appearance = "outline",
}: {
  icon: IconName
  label: string
  count?: number
  title: string
  children: ReactNode
  /** `soft` = Figma mobile: nền xanh nhạt, bo vuông. */
  appearance?: "outline" | "soft"
}) {
  return (
    <Popover>
      <AppTooltip text={label}>
        <PopoverTrigger asChild>
          <ButtonApp
            type="button"
            aria-label={count > 0 ? `${label} (${count})` : label}
            size="icon-lg"
            variant={appearance === "soft" ? "ghost" : "outline"}
            style={{
              overflow: "unset",
            }}
            className={cn(
              "relative text-primary",
              appearance === "soft"
                ? "size-9 rounded-2xl border-0 bg-primary/15 shadow-[0_2px_8px_rgb(0_0_0/6%)] hover:bg-primary/20"
                : ""
            )}
          >
            <AppHugeIcon
              icon={icon}
              size={18}
              className="text-brand-secondary"
            />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-white">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </ButtonApp>
        </PopoverTrigger>
      </AppTooltip>

      <PopoverContent align="end" className="w-72 overflow-hidden p-0">
        <div className="border-b bg-primary/5 px-3 py-2 text-sm font-medium">
          {title}
        </div>
        {children}
      </PopoverContent>
    </Popover>
  )
}
