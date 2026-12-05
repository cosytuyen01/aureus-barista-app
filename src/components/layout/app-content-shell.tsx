import { type ReactNode } from "react"
import { cn } from "@/lib"
import AppHeading from "@/components/general/app-heading"
interface AppWrapperProps {
  title?: ReactNode
  description?: string
  children: ReactNode
  className?: string
  actions?: ReactNode
  isTableShell?: boolean
  /**
   * Màn chi tiết (breadcrumb + `TwoColumnLayout`): cột flex có chiều cao cố
   * định để từng cột tự cuộn, kèm `@container` cho `TwoColumnLayout responsive`
   * xếp chồng khi hẹp. Con nằm trực tiếp trong cột flex — nơi gọi bọc khối
   * hai cột bằng `min-h-0 flex-1`.
   */
  isDetailShell?: boolean
  isMasterDetail?: boolean
}
export function AppContentShell({
  title,
  description,
  children,
  className,
  actions,
  isTableShell = false,
  isDetailShell = false,
  isMasterDetail = false,
}: AppWrapperProps) {
  const Children = isTableShell ? (
    <div className="h-full min-h-0 flex-1">{children}</div>
  ) : (
    children
  )

  return (
    <div
      className={cn(
        isDetailShell
          ? "@container flex h-full min-h-0 flex-col gap-3 overflow-y-auto p-3"
          : cn(
              "h-full space-y-4 p-3",
              isTableShell ? "flex flex-col" : "overflow-y-auto"
            ),
        isMasterDetail && "px-0 pb-0",
        className
      )}
    >
      {title && (
        <div
          className={cn(
            "mb-4 flex items-center justify-between",
            isMasterDetail && "mb-2 px-3"
          )}
        >
          <AppHeading title={title} description={description} />
          <div className="flex items-center gap-2">{actions} </div>
        </div>
      )}
      {Children}
    </div>
  )
}
