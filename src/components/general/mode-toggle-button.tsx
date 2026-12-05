import { m } from "@/lib/i18n"
import { AppTooltip } from "../data-display"
import { useTheme } from "@/components/theme-provider"
import { AppHugeIcon, ButtonApp } from "."
import { SIDEBAR_ACTION_CLASS } from "@/components/general/sidebar-action-style"
import { memo, useSyncExternalStore } from "react"

/** Không có gì để theo dõi — chỉ cần phân biệt "trước/sau khi mount". */
const noopSubscribe = () => () => {}
const readMounted = () => true
const readMountedOnServer = () => false

/**
 * `theme` từ `useTheme` là `undefined` ở lần render đầu (server + client
 * trước khi mount) — so sánh `===` với nó trước đây không khớp nhánh nào,
 * nên server không render icon gì trong khi client (sau mount) lại render
 * icon Laptop (mặc định "system"). Hai bản HTML khác nhau này làm hydration
 * fail cho TOÀN CÂY, không chỉ riêng nút này — kéo theo việc React render
 * lại sạch phía client và xoá luôn các thuộc tính script khác đã kịp gắn lên
 * <html> trước khi hydrate (vd data-sidebar-style/data-brand).
 *
 * Cờ `mounted` giữ output giống hệt nhau ở lần render đầu của cả hai môi
 * trường (Laptop icon), chỉ chuyển sang icon đúng theme sau khi mount xong —
 * đúng pattern `mounted` next-themes khuyến nghị (provider trong repo giữ
 * nguyên hành vi đó).
 *
 * Dùng `useSyncExternalStore` thay vì `useState` + `useEffect(() => setState)`:
 * gọi `setState` đồng bộ ngay trong effect kích hoạt cascading render và bị
 * `react-hooks/set-state-in-effect` chặn ở lint. `getServerSnapshot` cho
 * server/lần render đầu, `getSnapshot` cho các lần sau — không có gì để theo
 * dõi nên `subscribe` là no-op.
 */
const ModeToggleButton = ({
  appearance = "default",
}: {
  appearance?: "default" | "sidebar"
}) => {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    noopSubscribe,
    readMounted,
    readMountedOnServer
  )

  const handleToggle = () => {
    if (theme === "system") setTheme("light")
    else if (theme === "light") setTheme("dark")
    else setTheme("system")
  }

  return (
    <AppTooltip text={m["common.displayMode"]()}>
      <ButtonApp
        variant={appearance === "sidebar" ? "ghost" : "outline"}
        className={appearance === "sidebar" ? SIDEBAR_ACTION_CLASS : undefined}
        size="icon-lg"
        onClick={handleToggle}
      >
        {mounted && theme === "light" && (
          <AppHugeIcon icon="Sun03Icon" className="h-5 w-5" />
        )}
        {mounted && theme === "dark" && (
          <AppHugeIcon icon="Moon02Icon" className="h-5 w-5" />
        )}
        {(!mounted || theme === "system") && (
          <AppHugeIcon
            icon="LaptopIcon"
            className="h-5 w-5 text-current"
            strokeWidth={1.5}
          />
        )}
        <span className="sr-only">{m["common.toggleTheme"]()}</span>
      </ButtonApp>
    </AppTooltip>
  )
}

export default memo(ModeToggleButton)
