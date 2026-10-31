"use client"

import { memo, useState } from "react"
import type { VariantProps } from "class-variance-authority"
import { AppTooltip } from "@/components/data-display"
import { Button, buttonVariants } from "@/components/ui/button"
import { copyToClipboard } from "@/lib/utils"
import AppHugeIcon from "./app-huge-icon"

interface CopyButtonProps {
  title: string
  text?: string
  className?: string
}

const CopyButton = ({
  text,
  title,
  className,
  variant = "outline",
  size = "icon",
  ...props
}: CopyButtonProps & VariantProps<typeof buttonVariants>) => {
  const [copied, setCopied] = useState(false)

  if (!text) return null

  const handleCopy = async () => {
    if (copied) return
    if (await copyToClipboard(text)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <AppTooltip text={title}>
      <Button
        {...props}
        variant={variant}
        size={size}
        className={className}
        type="button"
        aria-label={title}
        onClick={handleCopy}
      >
        {copied ? (
          <AppHugeIcon
            icon="CheckmarkCircle01Icon"
            className="text-green-500"
            size={12}
          />
        ) : (
          <AppHugeIcon icon="CopyIcon" size={12} />
        )}
      </Button>
    </AppTooltip>
  )
}

export default memo(CopyButton)
