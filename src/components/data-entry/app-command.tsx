"use client"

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
import { Check, ChevronDown, Loader2, X } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Spinner } from "../ui/spinner"
import { Skeleton } from "../ui/skeleton"

// ─── Shared types ─────────────────────────────────────────────────────────────

export type SelectOption = {
  label: string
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
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  clearLabel?: string
  disabled?: boolean
  isLoading?: boolean
  isClearable?: boolean
  isSearchable?: boolean
  className?: string
  onBlur?: () => void
  name?: string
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
 * hai bản ghi cùng tên) bị coi là một: cùng highlight, cùng lọc. Mỗi item nhận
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
  "**:[[cmdk-group-heading]]:text-[0.6875rem] **:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:tracking-wide **:[[cmdk-group-heading]]:text-foreground/80 **:[[cmdk-group-heading]]:uppercase",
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
          "h-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-sm/relaxed",
        xs: "h-5 rounded-sm px-2.5 text-[0.625rem]",
        sm: "h-6 rounded-[min(var(--radius-md),12px)] px-2.5 text-sm/relaxed",
        lg: "h-9 rounded-[min(var(--radius-md),12px)] px-3 text-sm/relaxed",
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
      lg: "[&>svg:not([class*='size-'])]:size-4",
    },
  },
  defaultVariants: { size: "default" },
})

const trailingIconVariants = cva("shrink-0 text-muted-foreground opacity-50", {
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

const clearIconVariants = cva("shrink-0", {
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

const itemVariants = cva("gap-2", {
  variants: {
    size: {
      default: "h-7 rounded-[min(var(--radius-md),12px)] px-2 text-xs/relaxed",
      xs: "h-5 rounded-sm px-1.5 text-[0.625rem]",
      sm: "h-6 rounded-[min(var(--radius-md),12px)] px-2 text-xs/relaxed",
      lg: "h-8 rounded-[min(var(--radius-md),12px)] px-2.5 text-xs/relaxed",
    },
  },
  defaultVariants: { size: "default" },
})

export type AppCommandSize = NonNullable<
  VariantProps<typeof triggerVariants>["size"]
>

function LoadingContent() {
  return (
    <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" />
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
 * Hiển thị icon (hoặc spinner khi loading) với divider mờ ngăn cách label.
 */
function TriggerAddon({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 pr-2 text-muted-foreground [&+*]:pl-0">
      {children}
      <span className="h-4 w-px bg-border" aria-hidden />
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
    value,
    onChange,
    onBlur,
    name,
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
        disabled={disabled}
        aria-label={placeholder}
        className={cn(
          triggerVariants({ size }),
          !!(icon || isLoading) && "pr-3 pl-2",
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
              <Spinner className="size-4 animate-spin" />
            ) : (
              <span className={triggerIconVariants({ size })}>{icon}</span>
            )}
          </TriggerAddon>
        )}

        {/* Label vùng */}
        <span className="min-w-0 flex-1 truncate px-0 text-left">
          {isLoading ? (
            <Skeleton className="h-4 w-full" />
          ) : selectedOption ? (
            <span className="flex items-center gap-1.5 text-foreground">
              {selectedOption.icon && (
                <span className="shrink-0 text-muted-foreground">
                  {selectedOption.icon}
                </span>
              )}
              {selectedOption.label}
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </span>

        {/* Actions */}
        <div className="ml-1.5 flex shrink-0 items-center gap-0.5">
          {isClearable && selectedOption && !isLoading && (
            <div
              className="rounded-sm p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={clearLabel}
              onClick={handleClear}
              onMouseDown={(e) => e.preventDefault()}
            >
              <X className={clearIconVariants({ size })} aria-hidden />
            </div>
          )}
          <ChevronDown className={trailingIconVariants({ size })} aria-hidden />
        </div>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={4}
        className="w-[var(--anchor-width)] min-w-[12rem] gap-0 p-0"
      >
        <Command shouldFilter={isSearchable} filter={filterByLabel}>
          {isSearchable && (
            <CommandInput placeholder={searchPlaceholder} className="h-8" />
          )}
          <CommandList ref={listRef} className="max-h-64">
            <CommandEmpty>{emptyText}</CommandEmpty>
            {isLoading ? (
              <LoadingContent />
            ) : (
              grouped.map(({ group, items }, gi) => (
                <React.Fragment key={group ?? "__flat"}>
                  {gi > 0 && <CommandSeparator />}
                  <CommandGroup
                    heading={group ?? undefined}
                    className={
                      group && groupVariant === "tree"
                        ? treeGroupClass
                        : undefined
                    }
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
                          className={itemVariants({ size })}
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
                            {isSelected && <Check className="size-2.5" />}
                          </span> */}
                          {opt.icon && (
                            <span className="shrink-0 text-muted-foreground">
                              {opt.icon}
                            </span>
                          )}
                          <span title={opt.label} className="flex-1 truncate">
                            {opt.label}
                          </span>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </React.Fragment>
              ))
            )}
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
          disabled={disabled}
          aria-label={placeholder}
          className={cn(
            triggerVariants({ size }),
            !!(icon || isLoading) && "pr-3 pl-2",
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
                <Spinner />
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
                  className="h-5 rounded-sm px-1.5 text-xs font-medium"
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
                className="rounded-sm p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={clearLabel}
                onClick={handleClear}
                onMouseDown={(e) => e.preventDefault()}
              >
                <X className={clearIconVariants({ size })} aria-hidden />
              </span>
            )}
            <ChevronDown
              className={trailingIconVariants({ size })}
              aria-hidden
            />
          </div>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          sideOffset={4}
          className="w-[var(--anchor-width)] min-w-[12rem] gap-0 p-0"
        >
          <Command shouldFilter={isSearchable} filter={filterByLabel}>
            {isSearchable && (
              <CommandInput placeholder={searchPlaceholder} className="h-8" />
            )}
            <CommandList ref={listRef} className="max-h-64">
              <CommandEmpty>{emptyText}</CommandEmpty>
              {isLoading ? (
                <LoadingContent />
              ) : (
                grouped.map(({ group, items }, gi) => (
                  <React.Fragment key={group ?? "__flat"}>
                    {gi > 0 && <CommandSeparator />}
                    <CommandGroup heading={group ?? undefined}>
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
                            className={itemVariants({ size })}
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
                              {isSelected && <Check className="size-2.5" />}
                            </span>
                            {opt.icon && (
                              <span className="shrink-0 text-muted-foreground">
                                {opt.icon}
                              </span>
                            )}
                            <span className="flex-1 truncate">{opt.label}</span>
                          </CommandItem>
                        )
                      })}
                    </CommandGroup>
                  </React.Fragment>
                ))
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    )
  }
)

CommandMultiApp.displayName = "CommandMultiApp"
