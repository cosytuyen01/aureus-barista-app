"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { toast } from "sonner"
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { AppHugeIcon } from "@/components/general"
import { Badge } from "@/components/reui/badge"
import { Button } from "@/components/ui/button"

/** Khung một mục demo dùng chung cho các trang `/ui-kit/*`. */

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Trình duyệt chặn clipboard — hãy bôi đen và sao chép thủ công.")
    }
  }

  return (
    <div className="relative mt-2.5">
      <pre className="overflow-x-auto rounded-md bg-muted/60 py-2 ps-2.5 pe-8 font-mono text-[0.6875rem] leading-4 text-foreground/80">
        {code}
      </pre>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="absolute end-1 top-1 text-muted-foreground"
        aria-label={copied ? "Đã sao chép" : "Sao chép code"}
        title={copied ? "Đã sao chép" : "Sao chép code"}
        onClick={() => void copy()}
      >
        <AppHugeIcon icon={copied ? Tick02Icon : Copy01Icon} size={12} strokeWidth={2} />
      </Button>
    </div>
  )
}

export function DemoRow({
  title,
  hint,
  code,
  source,
  children,
}: {
  title: string
  hint: ReactNode
  code?: string
  /** Demo gốc tương ứng trong `src/components/examples`. */
  source?: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-4 border-b border-border py-6 last:border-b-0 md:grid-cols-[17rem_minmax(0,1fr)] md:gap-8">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-sm font-semibold tracking-tight">{title}</p>
          {source && (
            <Badge size="sm" variant="secondary" className="font-mono">
              {source}
            </Badge>
          )}
        </div>
        <div className="mt-1 text-xs leading-5 text-muted-foreground">{hint}</div>
        {code && <CodeBlock code={code} />}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
