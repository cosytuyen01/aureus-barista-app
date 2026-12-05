import { AppHugeIcon } from "@/components/general"
import { cn } from "@/lib/utils"

interface MobileBackButtonProps {
  label: string
  onClick: () => void
  className?: string
}

/** Nút "‹" đầu mỗi cấp chi tiết trên mobile — nhãn dài (tên vườn, nông hộ) tự cắt. */
export function MobileBackButton({
  label,
  onClick,
  className,
}: MobileBackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "-ml-1 flex min-h-9 max-w-full items-center gap-1 pr-3 text-sm font-medium text-primary",
        className
      )}
    >
      <AppHugeIcon icon="ArrowLeft01Icon" size={18} className="shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  )
}
