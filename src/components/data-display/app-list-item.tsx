import type { ReactNode } from "react"
import AppAvatar, {
  type AppAvatarProps,
} from "@/components/data-display/app-avatar"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { AppHugeIcon, type IconName } from "@/components/general"
import { cn } from "@/lib/utils"
import { AppLink } from "@/components/navigation/app-link"

/**
 * Dòng danh sách chuẩn cho mọi màn danh sách mobile.
 *
 * Trước đây mỗi màn tự dựng một `<button>` riêng: chỗ ô icon 64px, chỗ 48px,
 * chỗ có chevron chỗ không, dù cùng là "chạm để mở chi tiết". Ở đây thống nhất
 * trên `ui/item`:
 *
 * - Chạm được vào thân dòng ⇒ LUÔN có mũi tên phải, kể cả khi mở sheet chứ
 *   không điều hướng — với người dùng thì cả hai đều là "mở ra cái gì đó".
 * - Nút `⋯` là hành động phụ, tách hẳn khỏi vùng chạm chính (không lồng button)
 *   và luôn hiện: bản desktop giấu sau `group-hover`, trên cảm ứng thì mất.
 * - Vùng chạm tối thiểu 44px.
 */

const MEDIA_TONE = {
  primary:
    "bg-gradient-to-b from-primary to-brand-secondary text-white backdrop-blur-2xl",
  muted: "border-border bg-muted text-muted-foreground",
  dashed: "border-dashed border-border bg-card text-muted-foreground",
  ghost: "border-0 bg-transparent text-primary",
} as const

export type AppListItemTone = keyof typeof MEDIA_TONE

export interface AppListItemProps {
  icon?: IconName
  /** Thay ô icon bằng nội dung tự dựng (avatar, ảnh…). */
  media?: ReactNode
  /** Image avatar; media takes precedence, avatar replaces the icon. */
  avatar?: AppAvatarProps & {
    shape?: "circle" | "rounded"
    size?: "sm" | "md" | "lg"
  }
  tone?: AppListItemTone
  title: ReactNode
  description?: ReactNode
  /** Dòng phụ thứ hai — địa chỉ, ghi chú… */
  meta?: ReactNode
  /**
   * Khối dưới `meta`, rộng bằng cột nội dung và KHÔNG bị cắt dòng — thanh tiến
   * độ, hàng chip. `description`/`meta` là `<p>` + `line-clamp-1` nên không
   * chứa được phần tử khối (`<p><div>` là HTML sai, React báo lỗi hydration).
   */
  footer?: ReactNode
  /** Nội dung sát mép phải, trước mũi tên (số liệu, badge). */
  trailing?: ReactNode
  /** Chạm vào thân dòng. Có giá trị ⇒ hiện mũi tên phải. */
  onOpen?: () => void
  /** Dùng thay `onOpen` khi dòng điều hướng sang route khác. */
  href?: string
  onActions?: () => void
  actionsLabel?: string
  /**
   * Hành động phụ tự dựng (vd nút "Quản lý") đặt cạnh thân dòng, thay cho nút
   * `⋯` của `onActions`. Nằm ngoài vùng chạm chính nên không lồng button.
   */
  actions?: ReactNode
  /**
   * Dòng phụ nằm NGOÀI vùng chạm chính (Link/button) — dùng khi cần đặt control
   * có nút bấm (vd mã + copy) mà không lồng button trong button.
   * Hiển thị thành hàng riêng, thẳng hàng cột nội dung.
   */
  supplementary?: ReactNode
  className?: string
}

export function AppListItem({
  icon,
  media,
  avatar,
  tone = "primary",
  title,
  description,
  meta,
  footer,
  trailing,
  onOpen,
  href,
  onActions,
  actionsLabel,
  actions,
  supplementary,
  className,
}: AppListItemProps) {
  const interactive = Boolean(onOpen || href)

  const body = (
    <>
      {(media || avatar || icon) && (
        <ItemMedia
          className={cn(
            "size-12 shrink-0 self-center rounded-lg border group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center",
            !media && !avatar && MEDIA_TONE[tone],
            (media || avatar) && "border-transparent",
            avatar &&
              !media &&
              (avatar.size === "lg"
                ? "size-18"
                : avatar.size === "sm"
                  ? "size-14"
                  : "size-16")
          )}
        >
          {media ??
            (avatar ? (
              <AppAvatar
                {...avatar}
                className={cn(
                  "size-full border-0 shadow-none after:hidden",
                  avatar.className,
                  "rounded-full [&>*]:rounded-full"
                )}
              />
            ) : (
              icon && (
                <AppHugeIcon
                  strokeWidth={2}
                  icon={icon}
                  size={tone === "ghost" ? 32 : 22}
                />
              )
            ))}
        </ItemMedia>
      )}

      <ItemContent className="min-w-0 gap-0.5">
        <ItemTitle className="w-full truncate text-base font-semibold">
          {title ?? "-"}
        </ItemTitle>
        {description && (
          <ItemDescription className="line-clamp-1 text-sm">
            {description}
          </ItemDescription>
        )}
        {meta && (
          <ItemDescription className="line-clamp-1 text-sm">
            {meta}
          </ItemDescription>
        )}
        {footer && (
          <div className="mt-1.5 w-full min-w-0 text-sm">{footer}</div>
        )}
      </ItemContent>

      {trailing && (
        <div className="shrink-0 text-right text-sm">{trailing}</div>
      )}

      {/* {interactive && (
        <AppHugeIcon
          icon="ArrowRight01Icon"
          size={17}
          strokeWidth={2}
          className="shrink-0 text-muted-foreground"
        />
      )} */}
    </>
  )

  const bodyClass =
    "flex min-h-11 min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5 text-left transition-colors duration-150 active:bg-muted/60"

  return (
    <Item
      variant="default"
      className={cn(
        "gap-0 overflow-hidden rounded-xl bg-card p-0 shadow-lg backdrop-blur-xl transition-all duration-200",
        interactive &&
          "hover:-translate-y-0.5 hover:bg-primary/5 hover:shadow-xl",
        className
      )}
    >
      {href ? (
        <AppLink href={href} className={bodyClass}>
          {body}
        </AppLink>
      ) : onOpen ? (
        <button type="button" onClick={onOpen} className={bodyClass}>
          {body}
        </button>
      ) : (
        <div className={cn(bodyClass, "active:bg-transparent")}>{body}</div>
      )}

      {actions && (
        <ItemActions className="shrink-0 pr-3">{actions}</ItemActions>
      )}

      {!actions && onActions && (
        <ItemActions className="shrink-0 pr-1">
          <button
            type="button"
            onClick={onActions}
            aria-label={actionsLabel}
            className="flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 active:bg-muted"
          >
            <AppHugeIcon icon="MoreVerticalIcon" size={18} />
          </button>
        </ItemActions>
      )}

      {supplementary && (
        <div
          className={cn(
            "min-w-0 basis-full px-3 pb-2.5",
            (media || avatar || icon) && "pl-[4.375rem]"
          )}
        >
          {supplementary}
        </div>
      )}
    </Item>
  )
}

/** Bọc nhiều `AppListItem` với khoảng cách thống nhất. */
export function AppListGroup({
  children,
  className,
  isPadding = false,
}: {
  children: ReactNode
  className?: string
  isPadding?: boolean
}) {
  return (
    <ItemGroup className={cn("gap-2.5", isPadding && "p-2", className)}>
      {children}
    </ItemGroup>
  )
}
