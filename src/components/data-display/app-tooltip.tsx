import React from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface AppTooltipProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  text?: React.ReactNode
  disabled?: boolean
  children: React.ReactNode
  side?: "top" | "right" | "bottom" | "left"
}

export function AppTooltip({
  text,
  open,
  onOpenChange,
  children,
  disabled,
  side = "bottom",
}: AppTooltipProps) {
  return (
    <Tooltip open={open} onOpenChange={onOpenChange}>
      <TooltipTrigger disabled={disabled} asChild>
        {children}
      </TooltipTrigger>
      {!disabled && (
        <TooltipContent side={side} className="z-100">
          {text}
        </TooltipContent>
      )}
    </Tooltip>
  )
}
