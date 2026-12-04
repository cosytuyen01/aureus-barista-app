/**
 * command-app.tsx
 *
 * AppCommand  — single select, popover trigger (giống combobox-select),
 *               generic TValue qua transformer (giống SelectApp / ComboBoxApp).
 *
 * CommandMultiApp — multi select, cùng trigger style,
 *                   value: string[] (không cần transformer).
 *
 * Điểm khác với ComboBoxApp / ComboboxSelect:
 *  - Dùng cmdk <Command> bên trong popover → có ô search + checkbox indicator.
 *  - Single: toggle (click lại → bỏ chọn).
 *  - Multi: trigger hiển thị badge đếm số lượng đã chọn.
 */

import * as React from "react"
import { defaultFilter } from "cmdk"
import { cva, type VariantProps } from "class-variance-authority"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui-compat/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui-compat/command"
import { Badge } from "@/components/ui-compat/badge"
import { cn } from "@/lib/utils"
import AppHugeIcon from "@/components/general/app-huge-icon"
import { Spinner } from "@/components/ui-compat/spinner"
import { Skeleton } from "../ui/skeleton"
import { inputFieldClass, inputWrapFieldClass } from "./app-input"
import { FloatingFieldOutline } from "./floating-field-outline"

// ─── Shared types ─────────────────────────────────────────────────────────────

export type SelectOption = {
  label: string
  labelNode?: React.ReactNode
  /** Secondary text in dropdown items; the trigger keeps the primary label. */
  description?: string
  value: string | number | boolean | null
  group?: string
  disabled?: boolean
  icon?: React.ReactNode
}

export type ValueTransformer<TValue> = {
  toInternal: (value: TValue) => string
  toExternal: (raw: string) => TValue
}

export const Transformers = {
  nullableBoolean: {
    toInternal: (v: boolean | null): string =>
      v === null ? "null" : String(v),
    toExternal: (s: string): boolean | null =>
      s === "true" ? true : s === "false" ? false : null,
  } satisfies ValueTransformer<boolean | null>,

  number: {
    toInternal: (v: number): string => String(v),
    toExternal: (s: string): number => Number(s),
  } satisfies ValueTransformer<number>,
}

// ─── Common props ─────────────────────────────────────────────────────────────

type CommandCommonProps = {
  options?: SelectOption[]
  /** Tìm từ server; không lọc lại các kết quả server theo chuỗi cục bộ. */
  onSearch?: (query: string) => void
  /** Nội dung cuối danh sách, ví dụ nút tải trang tiếp. */
  listFooter?: React.ReactNode
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  clearLabel?: string
  disabled?: boolean
  isLoading?: boolean
  isClearable?: boolean
  /** Hiện ô tìm kiếm trong PopoverContent. Truyền false để ẩn và tắt lọc. @default true */
  isSearchable?: boolean
  className?: string
  onBlur?: () => void
  name?: string
  /**
   * Accessible name của trigger. Mặc định lấy `placeholder` — set khi muốn
   * tên khác placeholder (VD form không hiện label: placeholder là gợi ý nhập,
   * còn tên điều khiển phải là tên trường thật).
   */
  ariaLabel?: string
  /** Icon bên trái trigger — giống InputGroupAddon của ComboBoxApp */
  icon?: React.ReactNode
  /**
   * Kích thước trigger + dropdown items + icons.
   * Đồng bộ với `Button` sizes — dùng chung 1 bộ size giữa select và button trong cùng hàng.
   * @default "default"
   */
  size?: AppCommandSize
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

function groupOptions(
  options: SelectOption[]
): { group: string | null; items: SelectOption[] }[] {
  const hasGroups = options.some((o) => o.group)
  if (!hasGroups) return [{ group: null, items: options }]

  const map = new Map<string, SelectOption[]>()
  const ungrouped: SelectOption[] = []

  for (const opt of options) {
    if (!opt.group) {
      ungrouped.push(opt)
      continue
    }
    const bucket = map.get(opt.group) ?? []
    bucket.push(opt)
    map.set(opt.group, bucket)
  }

  const result: { group: string | null; items: SelectOption[] }[] = []
  if (ungrouped.length) result.push({ group: null, items: ungrouped })
  for (const [group, items] of map) result.push({ group, items })
  return result
}

/**
 * cmdk mặc định lấy text của item làm `value` → hai option trùng label (vd.
 * hai nông hộ cùng tên) bị coi là một: cùng highlight, cùng lọc. Mỗi item nhận
 * `value` riêng theo id; prefix giữ value không rỗng vì cmdk bỏ qua item có
 * value "" khi highlight/lọc (option "Tất cả" thường mang value "").
 */
const toItemValue = (strVal: string) => `opt:${strVal}`

/**
 * Nhóm dạng cây (`groupVariant="tree"`) cho dữ liệu 2 cấp: heading đậm + viết
 * hoa như nút cha, mục con thụt vào sau một vạch dẫn. Mặc định của
 * `CommandGroup` chỉ là nhãn mờ cùng lề với mục — nhìn như cùng một cấp.
 * cmdk chỉ điều hướng phím qua `[cmdk-item]`, heading không bao giờ nhận focus.
 */
const treeGroupClass = cn(
  "**:[[cmdk-group-heading]]:text-sm **:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:tracking-wide **:[[cmdk-group-heading]]:text-foreground/80 **:[[cmdk-group-heading]]:uppercase",
  "[&_[cmdk-group-items]]:ml-3 [&_[cmdk-group-items]]:border-l [&_[cmdk-group-items]]:border-border [&_[cmdk-group-items]]:pl-1.5"
)

/** Search chỉ chấm điểm trên `keywords` (label) — id/UUID trong value không khớp nhầm query ngắn. */
const filterByLabel = (_value: string, search: string, keywords?: string[]) =>
  defaultFilter(keywords?.join(" ") ?? "", search)

// ─── CVA size variants (đồng bộ với Button) ──────────────────────────────────

const triggerVariants = cva(
  cn(
    "flex w-full items-center justify-between gap-0 rounded-lg border border-input bg-white py-0 font-normal whitespace-nowrap shadow-none transition-colors outline-none select-none",
    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
    "disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30"
  ),
  {
    variants: {
      size: {
        default:
          "h-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-sm/normal",
        xs: "h-5 rounded-sm px-2.5 text-2xs",
        sm: "h-6 rounded-[min(var(--radius-md),12px)] px-2.5 text-sm/normal",
        lg: "h-9 rounded-[min(var(--radius-md),12px)] px-4 text-sm/normal",
      },
    },
    defaultVariants: { size: "default" },
  }
)

/** Override size cho icon trong triggerAddon — không ghi đè khi icon đã set size riêng. */
const triggerIconVariants = cva("", {
  variants: {
    size: {
      default: "[&>svg:not([class*='size-'])]:size-4",
      xs: "rounded-sm [&>svg:not([class*='size-'])]:size-3",
      sm: "[&>svg:not([class*='size-'])]:size-3.5",
      lg: "size-4 [&>svg]:size-4",
    },
  },
  defaultVariants: { size: "default" },
})

const trailingIconVariants = cva("shrink-0 text-primary", {
  variants: {
    size: {
      default: "size-4",
      xs: "size-3",
      sm: "size-3.5",
      lg: "size-4",
    },
  },
  defaultVariants: { size: "default" },
})

const clearIconVariants = cva("shrink-0 text-primary", {
  variants: {
    size: {
      default: "size-3.5",
      xs: "size-3",
      sm: "size-3.5",
      lg: "size-4",
    },
  },
  defaultVariants: { size: "default" },
})

const itemVariants = cva("h-auto gap-2", {
  variants: {
    size: {
      default: "rounded-[min(var(--radius-md),12px)] px-2 text-sm/normal",
      xs: "rounded-sm px-1.5 text-2xs",
      sm: "rounded-[min(var(--radius-md),12px)] px-2 text-sm/normal",
      lg: "rounded-[min(var(--radius-md),12px)] px-2.5 text-sm/normal",
    },
    multiline: {
      false: "py-0",
      true: "py-2",
    },
  },
  compoundVariants: [
    { size: "default", multiline: false, className: "min-h-7" },
    { size: "xs", multiline: false, className: "min-h-5" },
    { size: "sm", multiline: false, className: "min-h-6" },
    { size: "lg", multiline: false, className: "min-h-8" },
    { size: "default", multiline: true, className: "min-h-12" },
    { size: "xs", multiline: true, className: "min-h-10" },
    { size: "sm", multiline: true, className: "min-h-11" },
    { size: "lg", multiline: true, className: "min-h-14" },
  ],
  defaultVariants: { size: "default", multiline: false },
})

function OptionLabel({ option }: { option: SelectOption }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-normal">
      {option.labelNode != null ? (
        <span className="min-w-0 whitespace-normal">{option.labelNode}</span>
      ) : (
        <span className="truncate">{option.label}</span>
      )}
      {option.description && (
        <span className="truncate text-xs leading-normal font-normal text-muted-foreground">
          {option.description}
        </span>
      )}
    </span>
  )
}

export type AppCommandSize = NonNullable<
  VariantProps<typeof triggerVariants>["size"]
>

function LoadingContent() {
  return (
    <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
      <AppHugeIcon
        icon="Loading03Icon"
        className="size-4 animate-spin text-primary"
      />
      Đang tải...
    </div>
  )
}

/**
 * PopoverContent luôn portal ra ngoài DOM subtree của Dialog/Sheet cha. Khi
 * Dialog/Sheet đang mở, Radix khoá wheel scroll toàn trang và chỉ cho qua
 * phần tử nằm trong subtree của nó — CommandList nằm ngoài nên wheel bị chặn
 * dù bản thân nó vẫn overflow-y-auto bình thường. Tự dịch scrollTop theo
 * deltaY để không phụ thuộc hành vi scroll mặc định bị khoá.
 */
function useCommandListWheelFix<T extends HTMLElement>() {
  return React.useCallback((el: T | null) => {
    if (!el) return
    const handleWheel = (e: WheelEvent) => {
      el.scrollTop += e.deltaY
      e.preventDefault()
    }
    el.addEventListener("wheel", handleWheel, { passive: false })
    return () => el.removeEventListener("wheel", handleWheel)
  }, [])
}

/**
 * Addon icon bên trái trigger — bắt chước InputGroupAddon của ComboBoxApp.
 * Icon 16px, cách giá trị 12px; cùng gutter với các ô nhập.
 */
function TriggerAddon({ children }: { children: React.ReactNode }) {
  return (
    <span className="mr-3 flex size-4 shrink-0 items-center justify-center text-primary">
      {children}
    </span>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// AppCommand — Single select
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @example String mode (tương thích ngược):
 * <AppCommand value={val} onChange={setVal} options={opts} />
 *
 * @example Ẩn ô tìm kiếm trong popover:
 * <AppCommand value={val} onChange={setVal} options={opts} isSearchable={false} />
 *
 * @example Generic mode:
 * <AppCommand
 *   value={isActive}
 *   onChange={(v) => setFiltersParams({ isActive: v })}
 *   options={opts}
 *   transformer={Transformers.nullableBoolean}
 * />
 *
 * @example React Hook Form:
 * <Controller
 *   name="status"
 *   control={control}
 *   render={({ field }) => <AppCommand {...field} options={statusOptions} isClearable />}
 * />
 */
export type AppCommandProps<TValue = string> = CommandCommonProps & {
  id?: string
  required?: boolean
  invalid?: boolean
  /** Ẩn nhãn nổi nhưng giữ tên truy cập qua ariaLabel. */
  hideLabel?: boolean
  "aria-describedby"?: string
  ref?: React.ForwardedRef<HTMLButtonElement>
  /** Nhãn nổi; mặc định lấy placeholder. Với triggerLabel tuỳ biến, cần truyền label để bật nhãn nổi. */
  label?: string
  /** Custom selected-value display, e.g. an icon for a collapsed sidebar. */
  triggerLabel?: React.ReactNode
  value?: TValue
  onChange?: (value: TValue) => void
  transformer?: ValueTransformer<TValue>
  /** Click lại item đang chọn → KHÔNG bỏ chọn (chỉ đóng popover). */
  disableDeselect?: boolean
  /**
   * Cách vẽ nhóm khi option có `group`. `"default"` giữ heading nhãn mờ;
   * `"tree"` cho dữ liệu cha–con (heading = cha, mục = con thụt lề).
   * @default "default"
   */
  groupVariant?: "default" | "tree"
}

function AppCommandInner<TValue = string>(
  {
    options = [],
    id,
    required,
    invalid,
    hideLabel,
    "aria-describedby": describedBy,
    value,
    onChange,
    onBlur,
    name,
    ariaLabel,
    placeholder = "Chọn giá trị...",
    searchPlaceholder = "Tìm kiếm...",
    emptyText = "Không tìm thấy.",
    clearLabel = "Xóa",
    disabled = false,
    isLoading = false,
    isClearable = false,
    isSearchable = true,
    className,
    icon,
    size = "lg",
    transformer,
    disableDeselect = false,
    groupVariant = "default",
    triggerLabel,
    label,
    onSearch,
    listFooter,
  }: AppCommandProps<TValue>,
  ref: React.ForwardedRef<HTMLButtonElement>
) {
  const [open, setOpen] = React.useState(false)
  const listRef = useCommandListWheelFix<HTMLDivElement>()

  // ── Transformer helpers ──────────────────────────────────────────────────
  const toInternal = React.useCallback(
    (v: TValue | undefined): string => {
      if (v === undefined || v === null) return ""
      if (transformer) return transformer.toInternal(v)
      return String(v)
    },
    [transformer]
  )

  const toExternal = React.useCallback(
    (raw: string): TValue => {
      if (transformer) return transformer.toExternal(raw)
      return raw as TValue
    },
    [transformer]
  )

  // ── Derived ──────────────────────────────────────────────────────────────
  const internalValue = toInternal(value)
  const floatingLabel = hideLabel
    ? undefined
    : (label ?? (triggerLabel == null ? placeholder : undefined))
  const isLabelFloating =
    open || internalValue !== "" || isLoading || triggerLabel != null

  const optionMap = React.useMemo(
    () => new Map(options.map((o) => [String(o.value), o])),
    [options]
  )

  const grouped = React.useMemo(() => groupOptions(options), [options])
  const selectedOption = internalValue
    ? optionMap.get(internalValue)
    : undefined

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleSelect = (raw: string) => {
    const opt = optionMap.get(raw)
    if (!opt || opt.disabled || disabled) return
    // Toggle: click lại option đang chọn → bỏ chọn (trừ khi disableDeselect)
    const isReselect = internalValue === raw
    if (isReselect && disableDeselect) {
      setOpen(false)
      return
    }
    onChange?.(isReselect ? toExternal("") : toExternal(raw))
    setOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onChange?.(toExternal(""))
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={ref}
        id={id}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel ?? floatingLabel ?? placeholder}
        data-floating={isLabelFloating || undefined}
        className={cn(
          inputFieldClass,
          triggerVariants({ size }),
          inputWrapFieldClass,
          "group/command relative bg-card leading-5 dark:bg-card",
          floatingLabel &&
            "border-transparent focus-visible:border-transparent focus-visible:ring-0",
          invalid &&
            !floatingLabel &&
            "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
          !!(icon || isLoading) && "pr-4 pl-3",
          isLoading && "pointer-events-none",
          className
        )}
        onBlur={onBlur}
        name={name}
      >
        {/* Icon addon — giống InputGroupAddon */}
        {(icon || isLoading) && (
          <TriggerAddon>
            {isLoading ? (
              <Spinner className="size-4 animate-spin text-primary" />
            ) : (
              <span className={triggerIconVariants({ size })}>{icon}</span>
            )}
          </TriggerAddon>
        )}

        {floatingLabel && (
          <FloatingFieldOutline
            label={
              <>
                {floatingLabel}
                {required ? <span className="ml-0.5">*</span> : null}
              </>
            }
            className={
              invalid
                ? "border-destructive"
                : "group-focus/command:border-ring group-data-[popup-open]/command:border-ring"
            }
            ringClassName={cn(
              "group-focus/command:opacity-100 group-data-[popup-open]/command:opacity-100",
              invalid &&
                "border-destructive/20 opacity-100 dark:border-destructive/40"
            )}
            insetClassName="w-3"
            labelClassName={
              size === "xs" ? "text-2xs font-normal" : "text-xs font-normal"
            }
            notchClassName="group-focus/command:max-w-[calc(100%-3.5rem)] group-focus/command:border-t-transparent group-data-[floating]/command:max-w-[calc(100%-3.5rem)] group-data-[floating]/command:border-t-transparent"
          />
        )}
        {floatingLabel && (
          <span
            aria-hidden="true"
            data-slot="floating-label"
            className={cn(
              "pointer-events-none absolute top-1/2 z-10 max-w-[calc(100%-3.5rem)] -translate-y-1/2 truncate rounded-sm px-1 py-0.5 leading-normal text-muted-foreground transition-[top,left,font-size,color] duration-150 ease-out group-focus/command:top-0 group-focus/command:left-3 group-focus/command:text-xs group-focus/command:font-normal group-focus/command:text-primary group-disabled/command:opacity-50 group-data-[floating]/command:top-0 group-data-[floating]/command:left-3 group-data-[floating]/command:text-xs group-data-[floating]/command:font-normal group-data-[popup-open]/command:text-primary motion-reduce:transition-none",
              icon || isLoading ? "left-9 max-w-[calc(100%-5rem)]" : "left-3",
              size === "xs" &&
                "text-2xs group-focus/command:text-2xs group-data-[floating]/command:text-2xs",
              invalid &&
                "text-destructive group-focus/command:text-destructive group-data-[popup-open]/command:text-destructive"
            )}
          >
            {floatingLabel}
            {required ? (
              <span className="ml-0.5 text-destructive">*</span>
            ) : null}
          </span>
        )}

        {/* Giá trị và nhãn nổi dùng hai lớp để nhãn luôn giữ tên trường. */}
        <span className="min-w-0 flex-1 truncate px-0 py-0.5 text-left leading-5">
          {isLoading ? (
            <Skeleton className="h-4 w-full" />
          ) : triggerLabel != null ? (
            triggerLabel
          ) : selectedOption ? (
            <span className="flex items-center gap-3 text-foreground">
              {selectedOption.icon && (
                <span className="shrink-0 text-primary [&>svg]:size-4">
                  {selectedOption.icon}
                </span>
              )}
              {selectedOption.labelNode ?? selectedOption.label}
            </span>
          ) : (
            <span
              className={cn(
                "text-muted-foreground",
                floatingLabel &&
                  "opacity-0 group-focus/command:opacity-100 group-data-[floating]/command:opacity-100",
                floatingLabel === placeholder && "invisible"
              )}
            >
              {placeholder}
            </span>
          )}
        </span>

        {/* Actions */}
        <div className="ml-1.5 flex shrink-0 items-center gap-0.5">
          {isClearable && selectedOption && !isLoading && (
            <div
              className="rounded-sm p-0.5 text-primary hover:bg-muted hover:text-primary/80"
              aria-label={clearLabel}
              onClick={handleClear}
              onMouseDown={(e) => e.preventDefault()}
            >
              <AppHugeIcon
                icon="Cancel01Icon"
                className={clearIconVariants({ size })}
                aria-hidden
              />
            </div>
          )}
          <AppHugeIcon
            icon="ArrowDown01Icon"
            className={trailingIconVariants({ size })}
            aria-hidden
          />
        </div>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={4}
        // z-100: popover portal ra gốc DOM, ngoài subtree của AppSheet (z-index
        // 51+ theo stack) — thiếu thì dropdown mở TẦM TẬM sau thân sheet khi
        // component nằm trong sheet (vd bộ lọc trong AppDynamicFilters).
        className="z-100 w-[var(--anchor-width)] min-w-[12rem] gap-0 p-0"
      >
        <Command
          shouldFilter={onSearch ? false : isSearchable}
          filter={filterByLabel}
          className="[&_[data-slot=command-input-wrapper]_svg]:text-primary [&_[data-slot=command-input-wrapper]_svg]:opacity-100"
        >
          {isSearchable && (
            <CommandInput
              placeholder={searchPlaceholder}
              onValueChange={onSearch}
              className="h-8 text-sm/normal"
            />
          )}
          <CommandList ref={listRef} className="max-h-64">
            <CommandEmpty className="text-sm/relaxed">{emptyText}</CommandEmpty>
            {isLoading ? (
              <LoadingContent />
            ) : (
              grouped.map(({ group, items }, gi) => (
                <React.Fragment key={group ?? "__flat"}>
                  {gi > 0 && <CommandSeparator />}
                  <CommandGroup
                    heading={group ?? undefined}
                    className={cn(
                      "**:[[cmdk-group-heading]]:text-sm",
                      group && groupVariant === "tree" && treeGroupClass
                    )}
                  >
                    {items.map((opt) => {
                      const strVal = String(opt.value)
                      const isSelected = internalValue === strVal
                      return (
                        <CommandItem
                          key={strVal}
                          value={toItemValue(strVal)}
                          keywords={[opt.label]}
                          disabled={opt.disabled}
                          data-checked={isSelected || undefined}
                          onSelect={() => handleSelect(strVal)}
                          className={itemVariants({
                            size,
                            multiline: !!opt.description,
                          })}
                        >
                          {/* Check indicator */}
                          {/* <span
                            className={cn(
                              "flex size-4 shrink-0 items-center justify-center rounded-full border border-primary transition-colors",
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "opacity-40",
                            )}
                          >
                            {isSelected && (
                              <AppHugeIcon icon="Tick01Icon" className="size-2.5" />
                            )}
                          </span> */}
                          {opt.icon && (
                            <span className="shrink-0 text-primary">
                              {opt.icon}
                            </span>
                          )}
                          <OptionLabel option={opt} />
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </React.Fragment>
              ))
            )}
            {listFooter}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export const AppCommand = React.forwardRef(AppCommandInner) as <
  TValue = string,
>(
  props: AppCommandProps<TValue> & {
    ref?: React.ForwardedRef<HTMLButtonElement>
  }
) => React.ReactElement

;(AppCommand as any).displayName = "AppCommand"

// ─────────────────────────────────────────────────────────────────────────────
// CommandMultiApp — Multi select
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Trigger hiển thị badge đếm số lượng khi đã chọn.
 *
 * @example
 * <CommandMultiApp
 *   value={selectedIds}
 *   onChange={setSelectedIds}
 *   options={opts}
 *   isClearable
 * />
 *
 * @example React Hook Form:
 * <Controller
 *   name="tags"
 *   control={control}
 *   render={({ field }) => <CommandMultiApp {...field} options={tagOptions} />}
 * />
 */
export type CommandMultiAppProps = CommandCommonProps & {
  value?: string[]
  onChange?: (value: string[]) => void
}

export const CommandMultiApp = React.forwardRef<
  HTMLButtonElement,
  CommandMultiAppProps
>(
  (
    {
      options = [],
      value = [],
      onChange,
      onBlur,
      name,
      ariaLabel,
      placeholder = "Chọn giá trị...",
      searchPlaceholder = "Tìm kiếm...",
      emptyText = "Không tìm thấy.",
      clearLabel = "Xóa tất cả",
      disabled = false,
      isLoading = false,
      isClearable = false,
      isSearchable = true,
      className,
      icon,
      size = "lg",
      onSearch,
      listFooter,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false)
    const listRef = useCommandListWheelFix<HTMLDivElement>()

    const optionMap = React.useMemo(
      () => new Map(options.map((o) => [String(o.value), o])),
      [options]
    )

    const grouped = React.useMemo(() => groupOptions(options), [options])

    const handleToggle = (raw: string) => {
      const opt = optionMap.get(raw)
      if (!opt || opt.disabled || disabled) return
      const next = value.includes(raw)
        ? value.filter((v) => v !== raw)
        : [...value, raw]
      onChange?.(next)
    }

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation()
      e.preventDefault()
      onChange?.([])
    }

    const hasSelection = value.length > 0

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          ref={ref}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel ?? placeholder}
          className={cn(
            inputFieldClass,
            triggerVariants({ size }),
            inputWrapFieldClass,
            "bg-card leading-5 dark:bg-card",
            !!(icon || isLoading) && "pr-4 pl-3",
            isLoading && "pointer-events-none",
            className
          )}
          onBlur={onBlur}
          name={name}
        >
          {/* Icon addon — giống InputGroupAddon */}
          {(icon || isLoading) && (
            <TriggerAddon>
              {isLoading ? (
                <Spinner className="text-primary" />
              ) : (
                <span className={triggerIconVariants({ size })}>{icon}</span>
              )}
            </TriggerAddon>
          )}

          {/* Label vùng */}
          <span className="min-w-0 flex-1 truncate px-0 text-left">
            {isLoading ? (
              <span className="inline-flex h-4 w-24 animate-pulse rounded bg-muted" />
            ) : hasSelection ? (
              <span className="flex items-center gap-1.5">
                <Badge
                  variant="secondary"
                  className="h-5 rounded-sm px-1.5 text-sm font-medium"
                >
                  {value.length}
                </Badge>
                <span className="truncate text-foreground">
                  {value.length === 1
                    ? (optionMap.get(value[0])?.label ?? value[0])
                    : `${value.length} đã chọn`}
                </span>
              </span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </span>

          {/* Actions */}
          <div className="ml-1.5 flex shrink-0 items-center gap-0.5">
            {isClearable && hasSelection && !isLoading && (
              <span
                role="button"
                tabIndex={-1}
                className="rounded-sm p-0.5 text-primary hover:bg-muted hover:text-primary/80"
                aria-label={clearLabel}
                onClick={handleClear}
                onMouseDown={(e) => e.preventDefault()}
              >
                <AppHugeIcon
                  icon="Cancel01Icon"
                  className={clearIconVariants({ size })}
                  aria-hidden
                />
              </span>
            )}
            <AppHugeIcon
              icon="ArrowDown01Icon"
              className={trailingIconVariants({ size })}
              aria-hidden
            />
          </div>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          sideOffset={4}
          // z-100 — cùng lý do với bản single-select ở trên: thắng z-index của
          // AppSheet khi component nằm trong sheet.
          className="z-100 w-[var(--anchor-width)] min-w-[12rem] gap-0 p-0"
        >
          <Command
            shouldFilter={onSearch ? false : isSearchable}
            filter={filterByLabel}
            className="[&_[data-slot=command-input-wrapper]_svg]:text-primary [&_[data-slot=command-input-wrapper]_svg]:opacity-100"
          >
            {isSearchable && (
              <CommandInput
                placeholder={searchPlaceholder}
                onValueChange={onSearch}
                className="h-8 text-sm/normal"
              />
            )}
            <CommandList ref={listRef} className="max-h-64">
              <CommandEmpty className="text-sm/relaxed">
                {emptyText}
              </CommandEmpty>
              {isLoading ? (
                <LoadingContent />
              ) : (
                grouped.map(({ group, items }, gi) => (
                  <React.Fragment key={group ?? "__flat"}>
                    {gi > 0 && <CommandSeparator />}
                    <CommandGroup
                      heading={group ?? undefined}
                      className="**:[[cmdk-group-heading]]:text-sm"
                    >
                      {items.map((opt) => {
                        const strVal = String(opt.value)
                        const isSelected = value.includes(strVal)
                        return (
                          <CommandItem
                            key={strVal}
                            value={toItemValue(strVal)}
                            keywords={[opt.label]}
                            disabled={opt.disabled}
                            data-checked={isSelected || undefined}
                            onSelect={() => handleToggle(strVal)}
                            className={itemVariants({
                              size,
                              multiline: !!opt.description,
                            })}
                          >
                            {/* Checkbox indicator */}
                            <span
                              className={cn(
                                "flex size-4 shrink-0 items-center justify-center rounded border border-primary transition-colors",
                                isSelected
                                  ? "bg-primary text-primary-foreground"
                                  : "opacity-40"
                              )}
                            >
                              {isSelected && (
                                <AppHugeIcon
                                  icon="Tick01Icon"
                                  className="size-2.5"
                                />
                              )}
                            </span>
                            {opt.icon && (
                              <span className="shrink-0 text-primary">
                                {opt.icon}
                              </span>
                            )}
                            <OptionLabel option={opt} />
                          </CommandItem>
                        )
                      })}
                    </CommandGroup>
                  </React.Fragment>
                ))
              )}
              {listFooter}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    )
  }
)

CommandMultiApp.displayName = "CommandMultiApp"
