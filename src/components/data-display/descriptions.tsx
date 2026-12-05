/**
 * Descriptions
 * ------------
 * Component hiển thị chi tiết dạng bảng label / value, cảm hứng từ
 * `antd Descriptions`. Dùng cho các panel/tab chi tiết (read-only info)
 * thay cho grid `FieldRow` rời rạc — mật độ thông tin cao hơn, mắt dễ scan
 * theo cột.
 *
 * ─── API ──────────────────────────────────────────────────────────────────
 *
 *   <Descriptions column={2} size="small" bordered>
 *     <Descriptions.Item label="Mã NV">NV001</Descriptions.Item>
 *     <Descriptions.Item label="Họ tên">Nguyễn Văn A</Descriptions.Item>
 *     <Descriptions.Item label="Địa chỉ" span={2}>
 *       123 Nguyễn Trãi, Q1, HCM
 *     </Descriptions.Item>
 *   </Descriptions>
 *
 * Hoặc dùng prop `items` array (khi tạo dynamic):
 *
 *   <Descriptions column={3} items={fields} />
 *
 * ─── Props chính ──────────────────────────────────────────────────────────
 *
 *   - `column`   số item tối đa mỗi row. Chấp nhận number hoặc object
 *                responsive: `{ xs: 1, md: 2, xl: 3 }`.
 *   - `bordered` bật khung viền bo góc + nền xám nhạt cho label cell.
 *   - `size`     `"small" | "middle" | "large"` — quy định padding cell.
 *   - `layout`   `"horizontal"` (label trái, value phải cùng row) hoặc
 *                `"vertical"` (label trên, value dưới trong cùng cell).
 *   - `colon`    thêm dấu `:` sau label (mặc định `false` cho tiếng Việt).
 *   - Item.span  số ô cột item này chiếm (default 1, có thể lớn hơn để
 *                merge hoặc dùng `"full"` để full-width).
 */

import {
  Children,
  isValidElement,
  useMemo,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"

// ─── Types ───────────────────────────────────────────────────────────────

export type DescriptionsSize = "small" | "middle" | "large"
export type DescriptionsLayout = "horizontal" | "vertical"

export interface DescriptionsItemProps {
  label: ReactNode
  icon?: ReactNode
  children?: ReactNode
  /**
   * Số cột item chiếm trong row. Mặc định `1`. Truyền `"full"` để chiếm toàn
   * bộ row bất kể `column` là bao nhiêu.
   */
  span?: number | "full"
  className?: string
  labelClassName?: string
  contentClassName?: string
}

export interface DescriptionsProps {
  /** Nếu truyền, hiển thị strip title bên trên bảng. */
  title?: ReactNode
  /** Node góc phải strip title (icon, action button...). */
  extra?: ReactNode
  /** Số item tối đa mỗi row (default `3`). */
  column?: number
  /** Separate adjacent item columns in horizontal layout. */
  divideColumns?: boolean
  /** Kích thước padding cell. Default `"small"` cho admin UI. */
  size?: DescriptionsSize
  /**
   * Bật khung viền bo góc + nền xám nhạt cho label cell — theo phong cách antd
   * bordered. Mặc định `false` cho density cao hơn.
   */
  variant?: "plain" | "bordered" | "divided"
  bordered?: boolean
  /** Label bên trái value (default) hoặc trên value. */
  layout?: DescriptionsLayout
  /** Thêm dấu `:` sau label. Default `false`. */
  colon?: boolean
  /** Chuỗi hiển thị khi content = null/undefined. Default `"—"`. */
  emptyValue?: ReactNode
  className?: string
  labelClassName?: string
  contentClassName?: string
  /** Alternative to children — khi cần build items dynamic. */
  items?: (DescriptionsItemProps & { key?: string | number })[]
  children?: ReactNode
}

// ─── Item marker component ───────────────────────────────────────────────

/**
 * Marker component — props được extract bởi parent `Descriptions`. Render
 * `null` để tránh vô tình lộ ra ngoài context Descriptions.
 */
export function DescriptionsItem(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _props: DescriptionsItemProps
): ReactNode {
  return null
}
DescriptionsItem.displayName = "DescriptionsItem"

// ─── Style tokens ────────────────────────────────────────────────────────

// Padding cell — điều chỉnh theo `size` prop. Áp dụng cho cả label và content
// cell trong bordered mode. Non-bordered dùng vertical padding nhẹ hơn.
const sizePaddingBordered: Record<DescriptionsSize, string> = {
  small: "px-3 py-1.5",
  middle: "px-4 py-1.5",
  large: "px-5 py-2.5",
}

const sizePaddingPlain: Record<DescriptionsSize, string> = {
  small: "px-0 py-1",
  middle: "px-0 py-1.5",
  large: "px-0 py-1.2",
}

const sizeTextClass: Record<DescriptionsSize, string> = {
  small: "text-xs",
  middle: "text-[13px]",
  large: "text-sm",
}

// ─── Helpers ─────────────────────────────────────────────────────────────

type NormalizedItem = DescriptionsItemProps & {
  key: string | number
  resolvedSpan: number
}

function normalizeItems(
  itemsProp: DescriptionsProps["items"],
  children: ReactNode,
  column: number
): NormalizedItem[] {
  if (itemsProp && itemsProp.length > 0) {
    return itemsProp.map((it, idx) => ({
      ...it,
      key: it.key ?? idx,
      resolvedSpan: resolveSpan(it.span, column),
    }))
  }

  const arr: NormalizedItem[] = []
  Children.forEach(children, (child, idx) => {
    if (!isValidElement(child)) return
    // Nhận diện qua displayName để tránh false-positive với các component
    // "render null" khác.
    const type = child.type as { displayName?: string }
    if (type?.displayName !== "DescriptionsItem") return
    const props = child.props as DescriptionsItemProps
    arr.push({
      ...props,
      key: (child as ReactElement & { key?: string | number }).key ?? idx,
      resolvedSpan: resolveSpan(props.span, column),
    })
  })
  return arr
}

function resolveSpan(
  span: number | "full" | undefined,
  column: number
): number {
  if (span === "full") return column
  if (typeof span !== "number" || span < 1) return 1
  return Math.min(span, column)
}

type Row = NormalizedItem[]

/**
 * Chia items thành các row theo `column`, tôn trọng `span`. Row cuối nếu
 * không đầy sẽ được padding bởi item cuối cùng (giống antd — cell cuối
 * stretch để chiếm phần còn lại).
 */
function groupRows(items: NormalizedItem[], column: number): Row[] {
  const rows: Row[] = []
  let current: Row = []
  let used = 0

  for (const item of items) {
    if (used + item.resolvedSpan > column) {
      // Stretch item cuối của row hiện tại để lấp phần còn lại
      if (current.length > 0) {
        const last = current[current.length - 1]
        last.resolvedSpan += column - used
      }
      rows.push(current)
      current = []
      used = 0
    }
    current.push(item)
    used += item.resolvedSpan
    if (used === column) {
      rows.push(current)
      current = []
      used = 0
    }
  }

  if (current.length > 0) {
    // Row cuối chưa đầy — stretch item cuối
    const last = current[current.length - 1]
    last.resolvedSpan += column - used
    rows.push(current)
  }

  return rows
}

// ─── Component ───────────────────────────────────────────────────────────

export function Descriptions({
  title,
  extra,
  column = 3,
  divideColumns = false,
  size = "middle",
  bordered = false,
  variant,
  layout = "horizontal",
  colon = false,
  emptyValue = "—",
  className,
  labelClassName,
  contentClassName,
  items,
  children,
}: DescriptionsProps) {
  const normalized = useMemo(
    () => normalizeItems(items, children, column),
    [items, children, column]
  )
  const rows = useMemo(
    () => groupRows(normalized, column),
    [normalized, column]
  )

  const isBordered = variant ? variant === "bordered" : bordered
  const isVertical = layout === "vertical"

  const cellPad = isBordered
    ? sizePaddingBordered[size]
    : sizePaddingPlain[size]
  const textCls = sizeTextClass[size]

  const labelBase = cn(
    "align-top font-medium text-muted-foreground",
    // Cho phép label wrap khi container hẹp (giống antd Descriptions ở
    // narrow viewport — "Hướng ban công" xuống 2 dòng). Ở wide viewport
    // label vẫn 1 dòng vì cột đủ rộng. `break-words` xử lý cả chuỗi dài
    // không có space.
    "text-left break-words",
    cellPad,
    textCls,
    // Xám trong suốt nhưng luôn pha trên `bg-card` của khung bo góc, không
    // phải nền panel phía sau — nên đặt Descriptions lên nền nào cũng ra
    // cùng một tông.
    isBordered && "border border-border bg-muted/50",
    !isBordered && "pr-3",
    labelClassName
  )

  const contentBase = cn(
    "align-top text-foreground",
    // `[overflow-wrap:anywhere]` cho phép chuỗi liền (email, URL, mã dài)
    // wrap trong cell thay vì tràn sang cột kế.
    "[overflow-wrap:anywhere]",
    cellPad,
    textCls,
    isBordered && "border border-border bg-card",
    contentClassName
  )

  // Colgroup — `table-layout: fixed` + tỉ lệ pair cố định. Trong mỗi pair:
  //   label = 45% × pair, content = 55% × pair.
  //
  // Lý do label chiếm gần 1/2 pair: label tiếng Việt hay dài do dấu +
  // ngữ nghĩa quản trị ("Trạng thái nhân sự", "Đăng nhập gần nhất",
  // "Ngày vô hiệu"…). Ratio 45% giúp label vừa khớp mà content vẫn đủ
  // hiển thị badge / short text. Container wider → cả 2 dư thoáng; container
  // narrow → cả 2 wrap tự nhiên (giống antd responsive, không dùng
  // `whitespace-nowrap`).
  const columnCount = isVertical ? column : column * 2
  const colWidths = useMemo<string[]>(() => {
    if (isVertical)
      return Array.from({ length: column }, () => `${100 / column}%`)
    const pairPct = 100 / column
    const labelPct = pairPct * 0.45
    const contentPct = pairPct - labelPct
    const out: string[] = []
    for (let i = 0; i < column; i++) {
      out.push(`${labelPct}%`)
      out.push(`${contentPct}%`)
    }
    return out
  }, [column, isVertical])

  const tableStyle: CSSProperties = {
    tableLayout: "fixed",
  }

  return (
    <div className={cn("min-w-0", className)}>
      {(title || extra) && (
        <div className="mb-2 flex items-center gap-2">
          {title ? (
            <div className="text-xs font-semibold text-foreground">{title}</div>
          ) : null}
          {extra ? <div className="ml-auto shrink-0">{extra}</div> : null}
        </div>
      )}

      <div
        className={cn(
          isBordered &&
            "overflow-hidden rounded-lg border border-border bg-card"
        )}
      >
        {/* `border-hidden` ở mô hình collapse triệt tiêu viền ngoài của cell
          (trùng viền khung bo góc), viền trong giữ nguyên. */}
        <table
          style={tableStyle}
          className={cn(
            "w-full border-collapse",
            isBordered && "border-hidden",
            variant === "divided" &&
              (isVertical
                ? "[&_tbody>tr]:border-border/60 [&_tbody>tr:nth-child(even):not(:last-child)]:border-b"
                : "[&_tbody>tr]:border-border/60 [&_tbody>tr:not(:last-child)]:border-b")
          )}
        >
          <colgroup>
            {colWidths.map((w, i) => (
              <col key={i} style={{ width: w }} />
            ))}
          </colgroup>
          <tbody>
            {rows.map((row, rIdx) => {
              if (isVertical) {
                // Vertical layout: 1 hàng label + 1 hàng content
                return (
                  <VerticalRow
                    key={rIdx}
                    row={row}
                    columnCount={columnCount}
                    labelClass={labelBase}
                    contentClass={contentBase}
                    colon={colon}
                    emptyValue={emptyValue}
                  />
                )
              }
              return (
                <tr key={rIdx}>
                  {row.map((item, iIdx) => {
                    const contentColSpan = item.resolvedSpan * 2 - 1
                    const content =
                      item.children == null || item.children === "" ? (
                        <span className="text-muted-foreground">
                          {emptyValue}
                        </span>
                      ) : (
                        item.children
                      )
                    return (
                      <ItemCells
                        key={item.key ?? iIdx}
                        label={
                          <span className="inline-flex items-center gap-2">
                            {item.icon && (
                              <span
                                aria-hidden="true"
                                className="shrink-0 text-primary [&>svg]:size-4"
                              >
                                {item.icon}
                              </span>
                            )}
                            {item.label}
                          </span>
                        }
                        content={content}
                        contentColSpan={contentColSpan}
                        labelClass={cn(
                          labelBase,
                          divideColumns &&
                            iIdx > 0 &&
                            "border-l border-border pl-6",
                          item.labelClassName
                        )}
                        contentClass={cn(
                          contentBase,
                          divideColumns && iIdx < row.length - 1 && "pr-6",
                          item.contentClassName
                        )}
                        colon={colon}
                      />
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Compound: `<Descriptions.Item ... />`
Descriptions.Item = DescriptionsItem

// ─── Row / Cell renderers ────────────────────────────────────────────────

function ItemCells({
  label,
  content,
  contentColSpan,
  labelClass,
  contentClass,
  colon,
}: {
  label: ReactNode
  content: ReactNode
  contentColSpan: number
  labelClass: string
  contentClass: string
  colon: boolean
}) {
  return (
    <>
      <th className={labelClass}>
        <span className="inline-flex items-center">
          {label}
          {colon ? <span className="ml-0.5">:</span> : null}
        </span>
      </th>
      <td className={contentClass} colSpan={contentColSpan}>
        {content}
      </td>
    </>
  )
}

function VerticalRow({
  row,
  columnCount,
  labelClass,
  contentClass,
  colon,
  emptyValue,
}: {
  row: NormalizedItem[]
  columnCount: number
  labelClass: string
  contentClass: string
  colon: boolean
  emptyValue: ReactNode
}) {
  return (
    <>
      <tr>
        {row.map((item, i) => (
          <th
            key={`l-${item.key ?? i}`}
            colSpan={item.resolvedSpan}
            className={cn(labelClass, item.labelClassName)}
          >
            <span className="inline-flex items-center">
              {item.icon && (
                <span
                  aria-hidden="true"
                  className="mr-2 shrink-0 [&>svg]:size-4"
                >
                  {item.icon}
                </span>
              )}
              {item.label}
              {colon ? <span className="ml-0.5">:</span> : null}
            </span>
          </th>
        ))}
      </tr>
      <tr>
        {row.map((item, i) => {
          const content =
            item.children == null || item.children === "" ? (
              <span className="text-muted-foreground">{emptyValue}</span>
            ) : (
              item.children
            )
          return (
            <td
              key={`c-${item.key ?? i}`}
              colSpan={item.resolvedSpan}
              className={cn(contentClass, item.contentClassName)}
            >
              {content}
            </td>
          )
        })}
      </tr>
      {/* placeholder để columnCount vertical layout hoạt động với colgroup */}
      {columnCount === 0 ? null : null}
    </>
  )
}
