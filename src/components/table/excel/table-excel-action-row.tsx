import AppHugeIcon, {
  type AppIconSource,
} from "@/components/general/app-huge-icon"
import { cn } from "@/lib/utils"

interface TableExcelActionRowProps {
  icon: AppIconSource
  label: string
  onClick: () => void
  disabled?: boolean
}

export function TableExcelActionRow({
  icon: Icon,
  label,
  onClick,
  disabled,
}: TableExcelActionRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-3 rounded-md border border-border bg-background px-3 py-2.5 text-left text-sm",
        "hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-60"
      )}
    >
      <AppHugeIcon
        icon={Icon}
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <span className="flex-1 truncate">{label}</span>
    </button>
  )
}
