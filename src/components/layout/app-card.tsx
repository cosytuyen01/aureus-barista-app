import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Scroller } from "../ui/scroller"

interface AppCardProps {
  title?: ReactNode
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** Thẻ nội dung dùng chung. Dùng viền thay vì đổ bóng theo quy ước admin. */
export function AppCard({ title, action, className, children }: AppCardProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-lg bg-card text-card-foreground shadow-sm ring-1 ring-foreground/10",
        className
      )}
    >
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 gap-y-1 border-b bg-primary/5 px-3 py-2">
          {typeof title === "string" ? (
            <h3 className="font-semibold tracking-tight">{title}</h3>
          ) : (
            title
          )}
          {action && <div className="flex items-center gap-2">{action}</div>}
        </header>
      )}
      <Scroller className="max-h-80 min-h-80 px-3 py-2">{children}</Scroller>
    </section>
  )
}
