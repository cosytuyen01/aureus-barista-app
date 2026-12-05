import { AppHugeIcon } from "@/components/general"
import { cn } from "@/lib/utils"

interface TableEmptyStateProps extends React.ComponentProps<"div"> {
  title: string
  description?: string
}

export function TableEmptyState({
  title,
  description,
  className,
  ...props
}: TableEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 py-10 text-center",
        className
      )}
      {...props}
    >
      <AppHugeIcon
        icon="InboxIcon"
        className="size-8 text-muted-foreground/60"
      />
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  )
}
