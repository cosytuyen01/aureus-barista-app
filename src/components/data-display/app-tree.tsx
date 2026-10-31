"use client"

import {
  useCallback,
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import {
  hotkeysCoreFeature,
  selectionFeature,
  syncDataLoaderFeature,
  type ItemInstance,
} from "@headless-tree/core"
import { useTree } from "@headless-tree/react"
import type { IconSvgElement } from "@hugeicons/react"
import {
  FileEmpty02Icon,
  FolderIcon,
  FolderOpenIcon,
  UnfoldLessIcon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"

import SearchInput from "@/components/data-entry/search-input"
import { AppHugeIcon, type IconName } from "@/components/general"
import { Tree, TreeItem, TreeItemLabel } from "@/components/reui/tree"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useT } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import AppAvatar from "./app-avatar"

/**
 * Cây phân cấp dùng chung (sơ đồ tổ chức, cây quyền, vùng làm việc → hạng mục,
 * thư mục chứng từ…). Bọc primitive `reui/tree` + `@headless-tree` bằng API
 * khai báo `nodes[]` lồng nhau để màn nghiệp vụ không phải tự dựng data loader.
 *
 * - `id` phải duy nhất toàn cây; trùng thì nút sau bị bỏ qua (cảnh báo ở dev).
 * - `disabled` kế thừa xuống toàn bộ nhánh con.
 * - Chọn (`selectionMode`) và đánh dấu (`checkable`) là hai trạng thái độc
 *   lập. Khi chỉ bật `checkable`, bấm/Space trên hàng lá sẽ đánh dấu; khi bật
 *   cả hai, bấm hàng để chọn, Space hoặc bấm ô để đánh dấu.
 * - `checkStrategy="cascade"`: `checkedIds` chỉ chứa nút lá, trạng thái thư mục
 *   suy ra từ toàn bộ lá của nhánh (kể cả lá đang bị lọc ẩn). Nút lá disabled
 *   giữ nguyên trạng thái khi bấm thư mục cha.
 * - Tìm kiếm không phân biệt dấu/hoa thường. Nút khớp hiện kèm cả nhánh con;
 *   trạng thái mở rộng trong lúc tìm là tạm thời, xoá từ khoá sẽ trả lại như cũ.
 * - Không ảo hoá: mọi hàng đang mở đều render — ổn tới ~1–2 nghìn hàng hiển thị.
 */

export type AppTreeToggleIcon = "chevron" | "plus-minus"
export type AppTreeSelectionMode = "none" | "single" | "multiple"
export type AppTreeCheckStrategy = "cascade" | "leaf" | "independent"
export type AppTreeCheckState = "checked" | "unchecked" | "indeterminate"

export interface AppTreeNode<TData = unknown> {
  id: string
  /** Dùng cho hiển thị, aria-label và tìm kiếm — bắt buộc là chuỗi. */
  label: string
  /** Dòng phụ dưới nhãn: chức danh, mã lô, diện tích… */
  description?: ReactNode
  icon?: IconName | IconSvgElement
  iconClassName?: string
  /** Hiện avatar thay cho icon; thiếu `src` thì dùng chữ cái đầu của `label`. */
  avatar?: { src?: string | null }
  /** Nội dung cuối hàng — số lượng, badge trạng thái. */
  badge?: ReactNode
  disabled?: boolean
  children?: readonly AppTreeNode<TData>[]
  data?: TData
}

export interface AppTreeRenderContext<TData = unknown> {
  node: AppTreeNode<TData>
  /** Cấp của nút, gốc là 0. */
  level: number
  isFolder: boolean
  isExpanded: boolean
  isSelected: boolean
  checkState?: AppTreeCheckState
  isMatch: boolean
  /** Từ khoá đã chuẩn hoá (bỏ dấu, chữ thường); rỗng khi không tìm. */
  query: string
}

export interface AppTreeProps<TData = unknown> {
  nodes: readonly AppTreeNode<TData>[]
  "aria-label"?: string
  /** Khoảng thụt mỗi cấp (px). */
  indent?: number
  toggleIcon?: AppTreeToggleIcon
  /** Đường gióng dọc theo cấp. */
  showGuides?: boolean
  /** Icon thư mục/tệp mặc định cho nút không khai báo `icon`. */
  showIcons?: boolean

  expandedIds?: readonly string[]
  defaultExpandedIds?: readonly string[] | "all"
  onExpandedIdsChange?: (ids: string[]) => void

  selectionMode?: AppTreeSelectionMode
  selectedIds?: readonly string[]
  defaultSelectedIds?: readonly string[]
  onSelectedIdsChange?: (ids: string[]) => void

  checkable?: boolean
  checkStrategy?: AppTreeCheckStrategy
  checkedIds?: readonly string[]
  defaultCheckedIds?: readonly string[]
  onCheckedIdsChange?: (ids: string[]) => void

  /** Bấm hoặc Enter trên hàng (kể cả thư mục). Không gọi cho nút disabled. */
  onNodeClick?: (node: AppTreeNode<TData>) => void

  /** Hiện ô tìm kiếm dựng sẵn phía trên cây. */
  searchable?: boolean
  /** Từ khoá điều khiển từ ngoài (ô tìm kiếm riêng trên toolbar màn hình). */
  searchValue?: string
  onSearchValueChange?: (value: string) => void
  searchPlaceholder?: string
  /** Nút mở rộng / thu gọn tất cả cạnh ô tìm kiếm. */
  showExpandControls?: boolean

  /** Thay phần chữ của hàng; toggle, checkbox, icon và badge vẫn giữ nguyên. */
  renderLabel?: (ctx: AppTreeRenderContext<TData>) => ReactNode
  /** Render nội dung cuối hàng, sau `badge`. Dùng cho hover-reveal actions. */
  renderTrailing?: (ctx: AppTreeRenderContext<TData>) => ReactNode
  emptyText?: ReactNode
  className?: string
  /** Class cho vùng danh sách — đặt `max-h-* overflow-auto` để cuộn riêng. */
  treeClassName?: string
}

type IdsUpdate = string[] | ((prev: string[]) => string[])

interface IndexedNode<TData> {
  node: AppTreeNode<TData>
  parentId: string
  level: number
  childIds: string[]
  /** Toàn bộ lá của nhánh; nút lá chứa chính nó. */
  leafIds: string[]
  disabled: boolean
  text: string
}

interface TreeIndex<TData> {
  nodes: Map<string, IndexedNode<TData>>
  rootIds: string[]
  folderIds: string[]
}

interface TreeFilter {
  matched: Set<string>
  visible: Set<string>
  /** Tổ tiên của nút khớp — mở sẵn để thấy kết quả. */
  reveal: string[]
}

const ROOT_ID = "__app-tree-root__"
const ROOT_NODE: AppTreeNode<never> = { id: ROOT_ID, label: "" }

/** `center`: tâm icon toggle tính từ mép hàng (px-2 + nửa icon) để canh đường gióng. */
const TOGGLE_LAYOUT: Record<
  AppTreeToggleIcon,
  { center: number; leafPadding: string }
> = {
  chevron: { center: 16, leafPadding: "not-in-data-[folder=true]:ps-7" },
  "plus-minus": {
    center: 15,
    leafPadding: "not-in-data-[folder=true]:ps-[1.625rem]",
  },
}

const GUIDES_CLASS =
  "relative before:pointer-events-none before:absolute before:inset-0 before:ms-(--tree-guide-offset) before:bg-[repeating-linear-gradient(to_right,transparent_0,transparent_calc(var(--tree-indent)-1px),var(--border)_calc(var(--tree-indent)-1px),var(--border)_calc(var(--tree-indent)))]"
/** Che đường gióng ở khe giữa các hàng để đường chỉ nối tới toggle của cấp cha. */
const GUIDE_MASK_CLASS =
  "relative before:absolute before:inset-x-0 before:-inset-y-0.5 before:-z-10 before:bg-background"
const INDETERMINATE_CLASS =
  "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground data-[state=indeterminate]:[&_svg]:hidden data-[state=indeterminate]:before:absolute data-[state=indeterminate]:before:h-0.5 data-[state=indeterminate]:before:w-2 data-[state=indeterminate]:before:rounded-full data-[state=indeterminate]:before:bg-current"

/** Mỗi code point → đúng 1 ký tự để vị trí khớp trên chuỗi đã chuẩn hoá trùng với chuỗi gốc. */
function foldChar(char: string): string {
  const lower = char.toLowerCase()
  if (lower === "đ") return "d"
  return lower.normalize("NFD").charAt(0) || char.charAt(0)
}

const foldText = (value: string) => Array.from(value, foldChar).join("")

function buildIndex<TData>(
  nodes: readonly AppTreeNode<TData>[]
): TreeIndex<TData> {
  const map = new Map<string, IndexedNode<TData>>()
  const folderIds: string[] = []

  const visit = (
    list: readonly AppTreeNode<TData>[],
    parentId: string,
    level: number,
    inheritedDisabled: boolean
  ): { ids: string[]; leaves: string[] } => {
    const ids: string[] = []
    const leaves: string[] = []
    for (const node of list) {
      if (node.id === ROOT_ID || map.has(node.id)) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(`[app-tree] Trùng id "${node.id}" — bỏ qua nút này.`)
        }
        continue
      }
      const entry: IndexedNode<TData> = {
        node,
        parentId,
        level,
        childIds: [],
        leafIds: [],
        disabled: inheritedDisabled || Boolean(node.disabled),
        text: foldText(node.label),
      }
      map.set(node.id, entry)
      ids.push(node.id)
      if (node.children?.length) {
        const nested = visit(node.children, node.id, level + 1, entry.disabled)
        entry.childIds = nested.ids
        entry.leafIds = nested.leaves
      }
      if (entry.childIds.length > 0) folderIds.push(node.id)
      else entry.leafIds = [node.id]
      leaves.push(...entry.leafIds)
    }
    return { ids, leaves }
  }

  const { ids } = visit(nodes, ROOT_ID, 0, false)
  return { nodes: map, rootIds: ids, folderIds }
}

function buildFilter<TData>(
  index: TreeIndex<TData>,
  query: string
): TreeFilter | null {
  if (!query) return null
  const matched = new Set<string>()
  const visible = new Set<string>()
  const reveal = new Set<string>()

  for (const [id, entry] of index.nodes) {
    if (!entry.text.includes(query)) continue
    matched.add(id)
    visible.add(id)
    for (
      let parentId = entry.parentId;
      parentId !== ROOT_ID && !reveal.has(parentId);
    ) {
      reveal.add(parentId)
      visible.add(parentId)
      parentId = index.nodes.get(parentId)?.parentId ?? ROOT_ID
    }
  }

  const stack = [...matched]
  const opened = new Set<string>()
  while (stack.length > 0) {
    const id = stack.pop()!
    if (opened.has(id)) continue
    opened.add(id)
    for (const childId of index.nodes.get(id)?.childIds ?? []) {
      visible.add(childId)
      stack.push(childId)
    }
  }

  return { matched, visible, reveal: [...reveal] }
}

const resolveIds = (update: IdsUpdate, prev: string[]) =>
  typeof update === "function" ? update(prev) : update

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i])

function useControllableIds(
  value: readonly string[] | undefined,
  initial: () => string[],
  onChange: ((ids: string[]) => void) | undefined
) {
  const [inner, setInner] = useState<string[]>(initial)
  const current = (value ?? inner) as string[]
  const commit = (next: string[]) => {
    if (sameIds(next, current)) return
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return [current, commit] as const
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return text
  const chars = Array.from(text)
  const start = chars.map(foldChar).join("").indexOf(query)
  if (start < 0) return text
  const end = start + query.length
  return (
    <>
      {chars.slice(0, start).join("")}
      <mark className="rounded-[3px] bg-warning/30 text-inherit">
        {chars.slice(start, end).join("")}
      </mark>
      {chars.slice(end).join("")}
    </>
  )
}

export function AppTree<TData = unknown>(props: AppTreeProps<TData>) {
  // headless-tree gắn feature lúc tạo instance — bật/tắt chọn phải dựng lại cây.
  const selectable = (props.selectionMode ?? "none") !== "none"
  return <AppTreeView key={selectable ? "selectable" : "static"} {...props} />
}

function AppTreeView<TData>({
  nodes,
  "aria-label": ariaLabel,
  indent = 20,
  toggleIcon = "chevron",
  showGuides = false,
  showIcons = false,
  expandedIds,
  defaultExpandedIds,
  onExpandedIdsChange,
  selectionMode = "none",
  selectedIds,
  defaultSelectedIds,
  onSelectedIdsChange,
  checkable = false,
  checkStrategy = "cascade",
  checkedIds,
  defaultCheckedIds,
  onCheckedIdsChange,
  onNodeClick,
  searchable = false,
  searchValue,
  onSearchValueChange,
  searchPlaceholder,
  showExpandControls = false,
  renderLabel,
  renderTrailing,
  emptyText,
  className,
  treeClassName,
}: AppTreeProps<TData>) {
  const { dict, t } = useT()
  const copy = dict.common.tree
  const baseId = useId()
  const labelId = `${baseId}-label`
  const selectable = selectionMode !== "none"

  const index = useMemo(() => buildIndex(nodes), [nodes])

  const [typedQuery, setTypedQuery] = useState(searchValue ?? "")
  const rawQuery = (searchValue ?? typedQuery).trim()
  const { query, filter } = useMemo(() => {
    const folded = foldText(rawQuery)
    return { query: folded, filter: buildFilter(index, folded) }
  }, [index, rawQuery])

  const handleSearchChange = useCallback(
    (value: string) => {
      setTypedQuery(value)
      onSearchValueChange?.(value)
    },
    [onSearchValueChange]
  )

  const [expanded, commitExpanded] = useControllableIds(
    expandedIds,
    () =>
      defaultExpandedIds === "all"
        ? index.folderIds
        : [...(defaultExpandedIds ?? [])],
    onExpandedIdsChange
  )
  const [searchExpansion, setSearchExpansion] = useState<{
    filter: TreeFilter | null
    ids: string[]
  }>({ filter: null, ids: [] })
  if (searchExpansion.filter !== filter) {
    setSearchExpansion({ filter, ids: filter?.reveal ?? [] })
  }
  const searchExpanded =
    searchExpansion.filter === filter
      ? searchExpansion.ids
      : (filter?.reveal ?? [])
  const activeExpanded = filter ? searchExpanded : expanded

  const [selected, commitSelected] = useControllableIds(
    selectedIds,
    () => [...(defaultSelectedIds ?? [])],
    onSelectedIdsChange
  )
  const [checked, commitChecked] = useControllableIds(
    checkedIds,
    () => [...(defaultCheckedIds ?? [])],
    onCheckedIdsChange
  )
  const checkedSet = useMemo(() => new Set(checked), [checked])

  const isDisabled = (id: string) => index.nodes.get(id)?.disabled ?? false

  const setExpandedItems = (update: IdsUpdate) => {
    if (filter)
      setSearchExpansion({ filter, ids: resolveIds(update, searchExpanded) })
    else commitExpanded(resolveIds(update, expanded))
  }

  const setSelectedItems = (update: IdsUpdate) => {
    let next = resolveIds(update, selected).filter((id) => !isDisabled(id))
    if (selectionMode === "single" && next.length > 1) {
      const added = next.filter((id) => !selected.includes(id))
      next = [added[added.length - 1] ?? next[next.length - 1]!]
    }
    commitSelected(next)
  }

  const getCheckState = (
    entry: IndexedNode<TData>
  ): AppTreeCheckState | undefined => {
    if (!checkable) return undefined
    const isFolder = entry.childIds.length > 0
    if (isFolder && checkStrategy === "leaf") return undefined
    if (!isFolder || checkStrategy === "independent") {
      return checkedSet.has(entry.node.id) ? "checked" : "unchecked"
    }
    let count = 0
    for (const leafId of entry.leafIds) if (checkedSet.has(leafId)) count++
    if (count === 0) return "unchecked"
    return count === entry.leafIds.length ? "checked" : "indeterminate"
  }

  const toggleCheck = (entry: IndexedNode<TData>) => {
    if (entry.disabled || getCheckState(entry) === undefined) return
    if (checkStrategy === "cascade" && entry.childIds.length > 0) {
      const targets = entry.leafIds.filter((id) => !isDisabled(id))
      const targetSet = new Set(targets)
      const turnOff = targets.every((id) => checkedSet.has(id))
      commitChecked(
        turnOff
          ? checked.filter((id) => !targetSet.has(id))
          : [...checked, ...targets.filter((id) => !checkedSet.has(id))]
      )
      return
    }
    const id = entry.node.id
    commitChecked(
      checkedSet.has(id) ? checked.filter((x) => x !== id) : [...checked, id]
    )
  }

  const tree = useTree<AppTreeNode<TData>>({
    rootItemId: ROOT_ID,
    indent,
    getItemName: (item) => item.getItemData()?.label ?? "",
    isItemFolder: (item) =>
      (index.nodes.get(item.getId())?.childIds.length ?? 0) > 0,
    dataLoader: {
      getItem: (id) =>
        index.nodes.get(id)?.node ?? (ROOT_NODE as AppTreeNode<TData>),
      getChildren: (id) => {
        const childIds =
          id === ROOT_ID ? index.rootIds : (index.nodes.get(id)?.childIds ?? [])
        return filter
          ? childIds.filter((childId) => filter.visible.has(childId))
          : childIds
      },
    },
    onPrimaryAction: (item) => {
      const entry = index.nodes.get(item.getId())
      if (!entry || entry.disabled) return
      if (checkable && !selectable && entry.childIds.length === 0)
        toggleCheck(entry)
      onNodeClick?.(entry.node)
    },
    state: selectable
      ? { expandedItems: activeExpanded, selectedItems: selected }
      : { expandedItems: activeExpanded },
    setExpandedItems,
    ...(selectable ? { setSelectedItems } : {}),
    features: selectable
      ? [syncDataLoaderFeature, selectionFeature, hotkeysCoreFeature]
      : [syncDataLoaderFeature, hotkeysCoreFeature],
  })

  // Đổi dữ liệu/bộ lọc không làm đổi state của headless-tree nên nó không tự
  // dựng lại danh sách; dựng ngay trong render để không lọt một frame cũ.
  const [builtFrom, setBuiltFrom] = useState({ index, filter })
  if (builtFrom.index !== index || builtFrom.filter !== filter) {
    setBuiltFrom({ index, filter })
    tree.rebuildTree()
  }

  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    entry: IndexedNode<TData>,
    checkState: AppTreeCheckState | undefined
  ) => {
    if (event.target !== event.currentTarget) return
    if (event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    if (entry.disabled) return
    if (event.key === " " && checkState !== undefined) toggleCheck(entry)
    else event.currentTarget.click()
  }

  const setAllExpanded = (expand: boolean) => {
    if (!expand) return setExpandedItems([])
    setExpandedItems(
      filter
        ? index.folderIds.filter((id) => filter.visible.has(id))
        : index.folderIds
    )
  }

  const layout = TOGGLE_LAYOUT[toggleIcon]
  const isEmpty = index.rootIds.length === 0
  const noMatches = filter !== null && filter.matched.size === 0

  const renderRow = (
    item: ItemInstance<AppTreeNode<TData>>,
    position: number
  ) => {
    const id = item.getId()
    const entry = index.nodes.get(id)
    if (!entry) return null

    const { node } = entry
    const isFolder = entry.childIds.length > 0
    const isExpanded = isFolder && item.isExpanded()
    const checkState = getCheckState(entry)
    const descriptionId =
      node.description && !renderLabel
        ? `${baseId}-desc-${position}`
        : undefined
    const icon =
      node.icon ??
      (showIcons
        ? isFolder
          ? isExpanded
            ? FolderOpenIcon
            : FolderIcon
          : FileEmpty02Icon
        : undefined)

    return (
      <TreeItem
        key={id}
        item={item}
        asChild
        data-disabled={entry.disabled || undefined}
        aria-disabled={entry.disabled || undefined}
        aria-checked={
          checkState === undefined
            ? undefined
            : checkState === "indeterminate"
              ? "mixed"
              : checkState === "checked"
        }
        aria-describedby={descriptionId}
        onKeyDown={(event) => handleRowKeyDown(event, entry, checkState)}
      >
        <div>
          <TreeItemLabel
            className={cn(
              layout.leafPadding,
              showGuides && GUIDE_MASK_CLASS,
              node.description != null && "py-1"
            )}
          >
            <span className="group/item flex min-w-0 flex-1 items-center gap-2">
              {checkState !== undefined && (
                <Checkbox
                  tabIndex={-1}
                  aria-hidden
                  checked={
                    checkState === "indeterminate"
                      ? "indeterminate"
                      : checkState === "checked"
                  }
                  disabled={entry.disabled}
                  className={cn("size-3.5", INDETERMINATE_CLASS)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => event.stopPropagation()}
                  onCheckedChange={() => {
                    toggleCheck(entry)
                    item.setFocused()
                    item.getElement()?.focus({ preventScroll: true })
                  }}
                />
              )}
              {node.avatar ? (
                <AppAvatar
                  fullName={node.label}
                  src={node.avatar.src}
                  className="size-6"
                />
              ) : icon ? (
                <AppHugeIcon
                  icon={icon}
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden
                  className={cn("text-muted-foreground", node.iconClassName)}
                />
              ) : null}
              <span className="min-w-0 flex-1">
                {renderLabel ? (
                  renderLabel({
                    node,
                    level: entry.level,
                    isFolder,
                    isExpanded,
                    isSelected: selectable && item.isSelected(),
                    checkState,
                    isMatch: filter?.matched.has(id) ?? false,
                    query,
                  })
                ) : (
                  <>
                    <span className="block">
                      <HighlightedText text={node.label} query={query} />
                    </span>
                    {node.description != null && (
                      <span
                        id={descriptionId}
                        className="block truncate text-[0.6875rem] leading-4 text-muted-foreground"
                      >
                        {node.description}
                      </span>
                    )}
                  </>
                )}
              </span>
              {node.badge != null && (
                <span className="ms-auto shrink-0 ps-1.5">{node.badge}</span>
              )}
              {renderTrailing && (
                <span className="shrink-0 opacity-0 transition-opacity duration-150 group-hover/item:opacity-100 focus-within:opacity-100">
                  {renderTrailing({
                    node,
                    level: entry.level,
                    isFolder,
                    isExpanded,
                    isSelected: selectable && item.isSelected(),
                    checkState,
                    isMatch: filter?.matched.has(id) ?? false,
                    query,
                  })}
                </span>
              )}
            </span>
          </TreeItemLabel>
        </div>
      </TreeItem>
    )
  }

  return (
    <div
      data-slot="app-tree"
      className={cn("flex min-w-0 flex-col gap-2.5", className)}
    >
      <span id={labelId} className="sr-only">
        {ariaLabel ?? copy.navLabel}
      </span>

      {(searchable || showExpandControls) && (
        <div className="flex items-center gap-1">
          {searchable && (
            <SearchInput
              className="w-full min-w-0 flex-1"
              placeholder={searchPlaceholder ?? copy.searchPlaceholder}
              defaultValue={searchValue}
              debounceTime={200}
              onChange={handleSearchChange}
            />
          )}
          {showExpandControls && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={copy.expandAll}
                title={copy.expandAll}
                disabled={isEmpty}
                onClick={() => setAllExpanded(true)}
              >
                <AppHugeIcon
                  icon={UnfoldMoreIcon}
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden
                />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={copy.collapseAll}
                title={copy.collapseAll}
                disabled={isEmpty}
                onClick={() => setAllExpanded(false)}
              >
                <AppHugeIcon
                  icon={UnfoldLessIcon}
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden
                />
              </Button>
            </>
          )}
        </div>
      )}

      <Tree
        tree={tree}
        indent={indent}
        toggleIconType={toggleIcon}
        aria-labelledby={labelId}
        aria-multiselectable={
          selectionMode === "multiple" ||
          (checkable && !selectable) ||
          undefined
        }
        style={
          showGuides
            ? ({
                "--tree-guide-offset": `${layout.center - indent}px`,
              } as CSSProperties)
            : undefined
        }
        className={cn(showGuides && GUIDES_CLASS, treeClassName)}
      >
        {tree.getItems().map(renderRow)}
      </Tree>

      {(isEmpty || noMatches) && (
        <p className="px-2 py-6 text-center text-sm leading-5 text-muted-foreground">
          {isEmpty
            ? (emptyText ?? copy.empty)
            : t(copy.noResults, { query: rawQuery })}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {filter ? t(copy.resultCount, { count: filter.matched.size }) : ""}
      </p>
    </div>
  )
}
