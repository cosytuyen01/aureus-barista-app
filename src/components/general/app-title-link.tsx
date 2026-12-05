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
 * Có `href` thì phần bấm được là một `<a>` thật (Tab tới được, Enter kích hoạt,
 * hỗ trợ copy link / mở tab mới). Với `isSpan` thì `<a>` là gốc DOM: `ref`,
 * `aria-*` và handler gắn thẳng vào anchor — cần thiết khi anchor là trigger
 * của tooltip (focus/tooltip phải bám đúng phần tử focus được).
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

interface AppTitleLinkBaseProps {
  level?: TitleProps["level"]
  isSpan?: boolean
  variant?: AppTitleLinkVariant
  className?: string
  children?: React.ReactNode
}

/** Nhánh `<button>` — phần bấm được là button thật. */
export interface AppTitleLinkButtonProps
  extends
    AppTitleLinkBaseProps,
    Omit<
      React.ButtonHTMLAttributes<HTMLButtonElement>,
      "className" | "color" | "onClick" | "type"
    > {
  href?: undefined
  type?: "reset" | "submit" | "button"
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}

/** Nhánh `<a>` — phần bấm được là anchor thật, `href` bắt buộc. */
export interface AppTitleLinkAnchorProps
  extends
    AppTitleLinkBaseProps,
    Omit<
      React.AnchorHTMLAttributes<HTMLAnchorElement>,
      "className" | "color" | "onClick"
    > {
  href: string
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
}

export type AppTitleLinkProps =
  AppTitleLinkButtonProps | AppTitleLinkAnchorProps

function isAnchorProps(
  props: AppTitleLinkProps
): props is AppTitleLinkAnchorProps {
  return typeof (props as AppTitleLinkAnchorProps).href === "string"
}

const AppTitleLink = React.forwardRef<HTMLElement, AppTitleLinkProps>(
  (props, ref) => {
    const {
      level = 1,
      isSpan = false,
      variant = "default",
      className,
      children,
    } = props
    const variantClass = VARIANT_CLASS[variant]

    if (isAnchorProps(props)) {
      // `variant`/`level`/`isSpan` là prop của component — không đẩy xuống DOM.
      // `className` cũng phải loại: `className` đã gắn vào thẻ ngoài/được ghép
      // với `INTERACTIVE_CLASS`, để trong `...rest` sẽ đè mất class của
      // phần bấm được (mất focus ring, mất màu link).
      const {
        href,
        onClick,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        variant: _variant,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        level: _level,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        isSpan: _isSpan,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        className: _className,
        ...anchorProps
      } = props

      // `isSpan` ⇒ anchor là gốc DOM: ref/aria/handler gắn thẳng vào `<a>`.
      // `level` (không isSpan) ⇒ giữ `<h1>`–`<h6>` làm gốc để không mất ngữ
      // nghĩa tiêu đề, nhưng phần bấm được vẫn là anchor bên trong.
      if (isSpan) {
        return (
          <a
            ref={ref as React.Ref<HTMLAnchorElement>}
            href={href}
            onClick={onClick}
            className={cn(variantClass, INTERACTIVE_CLASS, className)}
            {...anchorProps}
          >
            {children}
          </a>
        )
      }

      return (
        <AppTitle
          ref={ref as React.Ref<HTMLHeadingElement>}
          level={level}
          isSpan={isSpan}
          className={className}
        >
          <a
            href={href}
            onClick={onClick}
            className={cn(variantClass, INTERACTIVE_CLASS)}
            {...anchorProps}
          >
            {children}
          </a>
        </AppTitle>
      )
    }

    const {
      onClick,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      variant: _variant,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      level: _level,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      isSpan: _isSpan,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      className: _className,
      ...rest
    } = props

    if (!onClick) {
      // Không có phần bấm được ⇒ phần còn lại là thuộc tính thẻ tiêu đề.
      // `AppTitle` render `<h1>`–`<h6>`/`<span>` nên không nhận prop riêng
      // của `<button>` (`form`, `name`…).
      return (
        <AppTitle
          ref={ref as React.Ref<HTMLHeadingElement>}
          level={level}
          isSpan={isSpan}
          className={cn(variantClass, className)}
          {...(rest as React.HTMLAttributes<HTMLHeadingElement>)}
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
          {...rest}
        >
          {children}
        </button>
      </AppTitle>
    )
  }
)
AppTitleLink.displayName = "AppTitleLink"

export default AppTitleLink
