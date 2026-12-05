/**
 * `AppDynamicFilters` — nút mở bộ lọc (kèm badge đếm) + sheet chứa form lọc.
 *
 * Dùng chung cho mọi màn có bộ lọc động: bảng desktop, thẻ mobile, danh sách
 * cuộn vô hạn. Khác `TableFilterToggle` (bật/tắt hàng filter ngay trên header
 * bảng) — cái này mở một panel riêng cho bộ lọc **cấp màn hình**, thường là
 * bộ lọc gửi lên API và nằm trên URL.
 *
 * Điểm mấu chốt của thiết kế — sheet KHÔNG biết gì về schema của form:
 *
 *   1. Nút "Áp dụng" nằm ở footer, tức NGOÀI thẻ `<form>`. Nó submit form bằng
 *      thuộc tính HTML `form={formId}`. Nhờ vậy phần khung sheet dùng lại được
 *      cho mọi màn hình mà không cần generic hoá xuống tận nút bấm.
 *   2. Form tự đăng ký hàm reset qua `registerReset`, nút "Xoá bộ lọc" chỉ gọi
 *      lại — sheet không cần biết reset nghĩa là gì với từng màn hình.
 *   3. `{open && children}` cố ý unmount form khi đóng: lần mở sau form khởi
 *      tạo lại theo `defaultValues` mới nhất, khỏi cần effect reset thủ công.
 *
 * **Bản nháp không chạm vào dữ liệu.** Đổi giá trị trong sheet chỉ đổi state
 * cục bộ của form; chỉ khi bấm "Áp dụng" thì `onApply` mới chạy. Nhờ vậy
 * không có query nào bị bắn lệch khi người dùng đang chọn.
 *
 * Không truyền `labels` thì tự lấy từ localization của bảng.
 *
 * Usage:
 *   <AppDynamicFilters
 *     formId={EMPLOYEES_FILTER_FORM_ID}
 *     activeCount={activeFilterCount}
 *     onApply={onApplyFilters}
 *   >
 *     <EmployeesFilterForm defaultValues={appliedFilters} />
 *   </AppDynamicFilters>
 */

import * as React from "react"

import { AppTooltip } from "@/components/data-display/app-tooltip"
import { Button } from "@/components/ui/button"
import AppSheet from "@/components/feedback/app-sheet/app-sheet"
import { useTableLocalization } from "@/lib/table/localization"
import { cn } from "@/lib/utils"
import { ButtonApp } from "../general"
import AppHugeIcon from "../general/app-huge-icon"

// ─── Labels ──────────────────────────────────────────────────────────────────

export interface AppDynamicFiltersLabels {
  trigger: string
  title: string
  /** Dòng phụ dưới tiêu đề — AppSheet hiện ra, không phải sr-only. */
  description: string
  apply: string
  clear: string
  close: string
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface AppDynamicFiltersContextValue {
  formId: string
  setOpen: (open: boolean) => void
  onApply: (values: Record<string, unknown>) => void
  /** Form gọi lúc mount để nút "Xoá bộ lọc" biết phải làm gì; `null` để gỡ. */
  registerReset: (handler: (() => void) | null) => void
}

const AppDynamicFiltersContext =
  React.createContext<AppDynamicFiltersContextValue | null>(null)

/**
 * Truyền `TValues` để form nhận `onApply` đúng kiểu.
 *
 * Context không generic được (một instance dùng chung cho mọi màn hình), nên
 * kiểu được thu hẹp ở đây — đổi lại form không phải ép kiểu ở chỗ gọi.
 */
export function useAppDynamicFilters<
  TValues extends Record<string, unknown> = Record<string, unknown>,
>(): Omit<AppDynamicFiltersContextValue, "onApply"> & {
  onApply: (values: TValues) => void
} {
  const context = React.useContext(AppDynamicFiltersContext)
  if (!context) {
    throw new Error(
      "useAppDynamicFilters phải được dùng bên trong <AppDynamicFilters>"
    )
  }
  return context
}

// ─── Trigger ─────────────────────────────────────────────────────────────────

function AppDynamicFiltersTrigger({
  activeCount,
  label,
  disabled,
  onClick,
}: {
  activeCount: number
  label: string
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <AppTooltip text={label} side="bottom">
      <ButtonApp
        type="button"
        aria-label={label}
        variant="outline"
        size="icon-lg"
        disabled={disabled}
        onClick={onClick}
        style={{
          overflow: "unset",
        }}
        className={cn(
          "relative",
          // Đang có filter thì viền đậm lên để thấy ngay từ xa, không chỉ
          // dựa vào con số nhỏ ở góc.
          activeCount > 0 && "border-primary/50"
        )}
      >
        <AppHugeIcon icon="FilterIcon" className="text-muted-foreground" />
        {activeCount > 0 && (
          <span
            aria-hidden
            className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-4xl bg-primary px-1 text-3xs leading-none font-semibold text-primary-foreground"
          >
            {activeCount > 9 ? "9+" : activeCount}
          </span>
        )}
      </ButtonApp>
    </AppTooltip>
  )
}

// ─── Root ────────────────────────────────────────────────────────────────────

export interface AppDynamicFiltersProps<
  TValues extends Record<string, unknown>,
> {
  /**
   * Trùng với `id` của thẻ `<form>` bên trong — nút Áp dụng submit qua id này.
   *
   * Bắt buộc: không có id thì nút Apply không submit được form.
   */
  formId: string
  /** Số filter đang bật, hiện thành badge trên nút. */
  activeCount: number
  onApply: (values: TValues) => void
  children: React.ReactNode
  disabled?: boolean
  /** Không truyền thì lấy từ localization của bảng. */
  labels?: AppDynamicFiltersLabels
}

export function AppDynamicFilters<TValues extends Record<string, unknown>>({
  formId,
  activeCount,
  onApply,
  children,
  disabled,
  labels: labelsProp,
}: AppDynamicFiltersProps<TValues>) {
  const loc = useTableLocalization()
  const labels = labelsProp ?? loc.filters
  const [open, setOpen] = React.useState(false)
  const resetRef = React.useRef<(() => void) | null>(null)
  /**
   * Đã có form đăng ký handler reset chưa.
   *
   * Dùng **state** chứ không đọc `resetRef.current` trong render: form đăng
   * ký trong effect lúc mount (sau lần render đầu), nên đọc ref trong render
   * sẽ luôn ra `false` ở render đầu và nút "Xoá" không bao giờ sáng lên.
   */
  const [canClear, setCanClear] = React.useState(false)

  const registerReset = React.useCallback((handler: (() => void) | null) => {
    resetRef.current = handler
    setCanClear(handler !== null)
  }, [])

  const context = React.useMemo<AppDynamicFiltersContextValue>(
    () => ({
      formId,
      setOpen,
      onApply: onApply as (values: Record<string, unknown>) => void,
      registerReset,
    }),
    [formId, onApply, registerReset]
  )

  /**
   * Xoá bộ lọc — gọi handler mà form đã đăng ký, rồi đóng sheet.
   *
   * Handler do consumer định nghĩa (biết "xoá" nghĩa là gì với màn hình này:
   * xoá cả bộ lọc hay chỉ một phần). Chưa đăng ký thì nút bị disable thay vì
   * im lặng — người dùng bấm mà không có gì xảy ra là lỗi a11y.
   */
  const onClear = React.useCallback(() => {
    resetRef.current?.()
    setOpen(false)
  }, [])

  return (
    <AppDynamicFiltersContext.Provider value={context}>
      <AppDynamicFiltersTrigger
        activeCount={activeCount}
        label={labels.trigger}
        disabled={disabled}
        onClick={() => setOpen(true)}
      />

      <AppSheet
        open={open}
        onOpenChange={setOpen}
        title={labels.title}
        variant="narrow"
        bodyClassName="px-4 py-5"
        // Footer của AppSheet căn phải; ở đây cần "Xoá" dạt hẳn sang trái nên
        // tự dàn bên trong một hàng chiếm trọn chiều ngang.
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <ButtonApp
              type="button"
              variant="outline"
              onClick={onClear}
              disabled={!canClear}
            >
              {labels.clear}
            </ButtonApp>
            <div className="flex gap-2">
              <ButtonApp
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                {labels.close}
              </ButtonApp>
              {/* Nằm ngoài <form> nên phải submit qua `form={formId}`. */}
              <ButtonApp isGradient type="submit" form={formId}>
                {labels.apply}
              </ButtonApp>
            </div>
          </div>
        }
      >
        {open && children}
      </AppSheet>
    </AppDynamicFiltersContext.Provider>
  )
}
