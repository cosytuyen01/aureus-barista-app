import * as React from "react"
import { cn } from "@/lib"
import AppTitle, { type TitleProps } from "./app-title"

/**
 * Tiêu đề dạng link — cùng typography với `AppTitle` (`level` 1–6 hoặc `isSpan`),
 * thêm màu/gạch chân của link:
 *
 * - `default`: luôn `text-primary` + gạch chân.
 * - `subtle`: màu chữ thường, chỉ chuyển `text-primary` + gạch chân khi hover.
 *
 * Có `onClick` thì phần bấm được là một `<button>` thật (Tab tới được, có vòng
 * focus, Enter/Space kích hoạt) nằm trong thẻ của `AppTitle` (`h1`–`h6` hoặc
 * `span`) — giữ ngữ nghĩa tiêu đề và typography; `className` vẫn gắn ở thẻ
 * ngoài, `aria-label`/`title`… gắn vào button. Button kế thừa `overflow`,
 * `text-overflow`, `white-space` của thẻ ngoài nên `truncate` ở `className` vẫn
 * cắt chữ có dấu "…".
 *
 * Không dùng `AppTitle asChild`: nhánh đó lấy `Slot` từ `radix-ui` (namespace,
 * không phải component) nên render lỗi.
 */

const VARIANT_CLASS = {
  default:
    "text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-150 hover:decoration-primary",
  subtle:
    "text-foreground decoration-primary/40 underline-offset-4 transition-colors duration-150 hover:text-primary hover:underline",
} as const

const INTERACTIVE_CLASS =
  "max-w-full cursor-pointer rounded-sm text-left align-top outline-none [overflow:inherit] [text-overflow:inherit] [white-space:inherit] focus-visible:ring-2 focus-visible:ring-primary/40"

export type AppTitleLinkVariant = keyof typeof VARIANT_CLASS

export interface AppTitleLinkProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "onClick" | "color"
> {
  level?: TitleProps["level"]
  isSpan?: boolean
  variant?: AppTitleLinkVariant
  /** Có ⇒ render phần tử tương tác (`<button>`). */
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}

const AppTitleLink = React.forwardRef<HTMLElement, AppTitleLinkProps>(
  (
    {
      level = 1,
      isSpan = false,
      variant = "default",
      onClick,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const variantClass = VARIANT_CLASS[variant]

    if (!onClick) {
      return (
        <AppTitle
          ref={ref as React.Ref<HTMLHeadingElement>}
          level={level}
          isSpan={isSpan}
          className={cn(variantClass, className)}
          {...props}
        >
          {children}
        </AppTitle>
      )
    }

    return (
      <AppTitle
        ref={ref as React.Ref<HTMLHeadingElement>}
        level={level}
        isSpan={isSpan}
        className={className}
      >
        <button
          type="button"
          onClick={onClick}
          className={cn(variantClass, INTERACTIVE_CLASS)}
          {...props}
        >
          {children}
        </button>
      </AppTitle>
    )
  }
)
AppTitleLink.displayName = "AppTitleLink"

export default AppTitleLink
