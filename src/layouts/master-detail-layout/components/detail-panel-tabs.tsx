/**
 * DetailPanelTabs
 * ---------------
 * Port từ Landsoft-One-Web. Đổi đường dẫn `Tabs` và thay hai class token riêng
 * của repo đó (`bg-shell-content`, `shell-scrollbar`) bằng tương đương Eco.
 *
 * Tabs component dùng trong detail panel của các module.
 * Lifted tabs style + scroll ngang (ẩn thanh cuộn) + gradient fade và nút mũi tên 2 bên khi tab tràn.
 *
 * KHÔNG lưu cache, KHÔNG có nút close.
 * State tab active là useState local, không liên quan router.
 *
 * Layout của từng tab content do chính component content quyết định:
 * - Bảng MRT → tự fill 100% height, không cần padding ngoài.
 * - Form, text, card → tự thêm padding bên trong.
 * - Bất kỳ ReactNode nào khác đều hoạt động.
 *
 * TabsContent render với `overflow-hidden` + `h-full` để content fill đúng
 * chiều cao panel. Content tự quyết có scroll hay không.
 *
 * `isBodyScreen` — biến thể cho MÀN NGUYÊN TRANG (tabs chiếm trọn vùng nội
 * dung): nền `bg-card` tách khỏi header phía trên, tab to hơn (cao hơn, icon
 * 17px, chữ 0.9375rem) và tab active đổi nền gradient. Mặc định `false` →
 * nền `bg-primary/5` như panel nhúng trong `MasterDetailLayout`.
 */

import { Fragment, useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import AppHugeIcon, {
  type AppIconSource,
} from "@/components/general/app-huge-icon"
/** Mỗi lần bấm mũi tên cuộn bấy nhiêu px. */
const SCROLL_STEP_PX = 160
/** Dưới ngưỡng này coi như đang ở đầu dải — tránh nút trái nháy vì sai số subpixel. */
const SCROLL_START_TOLERANCE_PX = 4
/** Chừa chỗ cho nút mũi tên khi đưa tab active vào vùng nhìn (khớp `scroll-px-8`). */
const ARROW_GUTTER_PX = 32

export type DetailTab<T extends string = string> = {
  id: T
  label: string
  icon?: AppIconSource
  // Không có noPadding ở đây — padding là trách nhiệm của component content,
  // không phải config của tab. Tab chỉ biết id/label/icon.
}

interface DetailPanelTabsProps<T extends string> {
  tabs: readonly DetailTab<T>[]
  defaultTab: T
  activeTab?: T
  renderContent: (tabId: T) => React.ReactNode
  onTabChange?: (tabId: T) => void
  className?: string
  fadeFrom?: string
  /**
   * Màn nguyên trang: tabs + vùng nội dung dùng nền `bg-card` để tách khỏi
   * header phía trên, tab to hơn và tab active đổi nền gradient. Mặc định
   * `false` → nền `bg-primary/5` như panel nhúng trong `MasterDetailLayout`.
   */
  isBodyScreen?: boolean
  underlineTabs?: boolean
  transparentBackground?: boolean
  layout?: "fill" | "flow"
  keepMounted?: boolean
  stickyHeader?: boolean
  contentBackground?: React.ReactNode
}

export function DetailPanelTabs<T extends string>({
  layout = "fill",
  keepMounted = false,
  stickyHeader = false,
  tabs,
  defaultTab,
  activeTab: activeTabProp,
  renderContent,
  onTabChange,
  className,
  fadeFrom = "from-background",
  underlineTabs = false,
  contentBackground,
  transparentBackground = false,
  isBodyScreen = false,
}: DetailPanelTabsProps<T>) {
  const [internalActiveTab, setInternalActiveTab] = useState<T>(defaultTab)
  const activeTab = activeTabProp ?? internalActiveTab

  const [visitedTabs, setVisitedTabs] = useState<Set<T>>(
    () => new Set([activeTab])
  )
  if (keepMounted && !visitedTabs.has(activeTab)) {
    setVisitedTabs(new Set([...visitedTabs, activeTab]))
  }

  const handleTabChange = (nextTab: T) => {
    if (activeTabProp === undefined) {
      setInternalActiveTab(nextTab)
    }
    onTabChange?.(nextTab)
  }
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const scrollByStep = (direction: -1 | 1) => {
    scrollRef.current?.scrollBy({
      left: direction * SCROLL_STEP_PX,
      behavior: "smooth",
    })
  }

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const update = () => {
      setCanScrollLeft(el.scrollLeft > SCROLL_START_TOLERANCE_PX)
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    }

    update()
    el.addEventListener("scroll", update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)

    return () => {
      el.removeEventListener("scroll", update)
      ro.disconnect()
    }
  }, [tabs.length])

  // Đưa tab active vào vùng nhìn, chừa gutter cho nút mũi tên ở hai mép.
  useEffect(() => {
    const el = scrollRef.current
    const tab = el?.querySelector<HTMLElement>(
      '[role="tab"][aria-selected="true"]'
    )
    if (!el || !tab) return

    const list = el.getBoundingClientRect()
    const rect = tab.getBoundingClientRect()
    const hiddenLeft = list.left + ARROW_GUTTER_PX - rect.left
    const hiddenRight = rect.right - (list.right - ARROW_GUTTER_PX)

    if (hiddenLeft > 0) {
      el.scrollBy({ left: -hiddenLeft, behavior: "smooth" })
    } else if (hiddenRight > 0) {
      el.scrollBy({ left: hiddenRight, behavior: "smooth" })
    }
  }, [activeTab])

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => handleTabChange(v as T)}
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-0",
        layout === "flow" && "flex-none",
        className,
        isBodyScreen && "-mx-4"
      )}
    >
      {/* ===== Tab list với scroll + gradient fade ===== */}
      <div
        className={cn(
          "relative shrink-0",
          stickyHeader && "sticky top-0 z-20 bg-card"
        )}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-8",
            "bg-gradient-to-r to-transparent",
            isBodyScreen ? "via-card/80" : "via-background/80",
            fadeFrom,
            "transition-opacity duration-150",
            canScrollLeft ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 right-0 bottom-0 z-10 w-8",
            "bg-gradient-to-l to-transparent",
            isBodyScreen ? "via-card/80" : "via-background/80",
            fadeFrom,
            "transition-opacity duration-150",
            canScrollRight ? "opacity-100" : "opacity-0"
          )}
        />

        <TabsScrollArrow
          side="left"
          visible={canScrollLeft}
          label={m["common.tabsScrollLeft"]()}
          onClick={() => scrollByStep(-1)}
        />
        <TabsScrollArrow
          side="right"
          visible={canScrollRight}
          label={m["common.tabsScrollRight"]()}
          onClick={() => scrollByStep(1)}
        />

        <TabsList
          ref={scrollRef}
          className={cn(
            underlineTabs && "min-h-12 px-3",
            "h-9! justify-start rounded-none bg-transparent p-0 pt-[2px]",
            // Màn nguyên trang: nền tab list trong suốt để `bg-card` của
            // khung tabs lo phần nền, tách khỏi header phía trên.
            isBodyScreen && "px-3",
            "w-full scroll-px-8 overflow-x-auto overflow-y-hidden",
            "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          )}
        >
          {tabs.map((tab, i) => {
            const Icon = tab.icon
            const isActive = tab.id === activeTab
            return (
              <Fragment key={tab.id}>
                {/* Separator — ẩn khi kề bên tab active */}
                {i > 0 &&
                  tabs[i - 1]?.id !== activeTab &&
                  tab.id !== activeTab && (
                    <span
                      aria-hidden
                      className={cn(
                        "my-2 w-px shrink-0 self-center bg-border",
                        isBodyScreen ? "h-5" : "h-4"
                      )}
                    />
                  )}

                <TabsTrigger
                  value={tab.id}
                  className={cn(
                    "group/tab order-b relative flex-none shrink-0 rounded-none",
                    "inline-flex h-9 items-center gap-1.5",
                    "bg-transparent! shadow-none!",
                    "data-active:border-primary/40 dark:data-active:border-primary/50",
                    // Màn nguyên trang: tab cao hơn, tab active đổi nền gradient
                    // thay vì nền phẳng để nổi trên nền `bg-card`.
                    "px-4 data-active:border-b-transparent data-active:bg-linear-to-br data-active:from-transparent data-active:via-primary/5 data-active:to-card!",
                    "data-active:z-10 data-active:-mb-px data-active:rounded-t-sm data-active:rounded-b-none data-active:border-b-0!",
                    underlineTabs &&
                      "h-12 data-active:border-0 data-active:border-b-2! data-active:border-b-primary! data-active:bg-none"
                  )}
                >
                  {Icon && (
                    <AppHugeIcon
                      icon={Icon}
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        isActive ? "text-primary!" : "text-muted-foreground"
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "whitespace-nowrap transition-colors",
                      isBodyScreen ? "text-[0.9375rem]" : "text-sm",
                      isActive
                        ? "text-base font-bold text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {tab.label}
                  </span>
                </TabsTrigger>
              </Fragment>
            )
          })}
          <span className="absolute right-0 bottom-0 left-0 border-b"></span>
        </TabsList>
      </div>

      {/* ===== Tab content =====
       * `overflow-hidden` + `h-full`: content fill đúng chiều cao panel.
       * Content tự quyết layout bên trong:
       *   - MRT DataGrid → tự fill h-full, không cần padding ngoài
       *   - Nội dung thông thường → tự thêm padding (p-4, p-6, v.v.)
       *   - Bất kỳ thứ gì khác (form, card, chart, ...) → đều hoạt động
       */}
      <div
        className={cn(
          "relative min-h-0",
          layout === "fill" ? "flex-1" : "flex-none",
          transparentBackground
            ? "bg-transparent"
            : contentBackground
              ? "isolate bg-card"
              : isBodyScreen
                ? "bg-card"
                : "bg-primary/5"
        )}
      >
        {contentBackground}
        {tabs.map((tab) => (
          <TabsContent
            key={tab.id}
            value={tab.id}
            keepMounted={keepMounted}
            className={cn(
              "mt-0 pt-2",
              layout === "fill"
                ? "absolute inset-0 overflow-hidden"
                : "relative",
              tab.id !== activeTab && "hidden"
            )}
          >
            {tab.id === activeTab || (keepMounted && visitedTabs.has(tab.id))
              ? renderContent(tab.id)
              : null}
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}

interface TabsScrollArrowProps {
  side: "left" | "right"
  visible: boolean
  label: string
  onClick: () => void
}

function TabsScrollArrow({
  side,
  visible,
  label,
  onClick,
}: TabsScrollArrowProps) {
  const Icon = side === "left" ? "ChevronLeftIcon" : "ChevronRightIcon"
  return (
    <div
      className={cn(
        "pointer-events-none absolute top-0 bottom-0 z-20 flex items-center",
        side === "left" ? "left-0.5" : "right-0.5"
      )}
    >
      <Button
        type="button"
        variant="secondary"
        size="icon"
        tabIndex={-1}
        aria-label={label}
        onClick={onClick}
        className={cn(
          "pointer-events-auto size-7 text-muted-foreground hover:text-foreground",
          "transition-[opacity,visibility] duration-150 ease-out",
          visible ? "visible opacity-100" : "invisible opacity-0"
        )}
      >
        <AppHugeIcon icon={Icon} className="size-4" aria-hidden />
      </Button>
    </div>
  )
}
