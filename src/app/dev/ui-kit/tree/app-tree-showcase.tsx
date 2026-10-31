"use client"

/**
 * Showcase cho `@/components/data-display/app-tree` — phủ 6 demo gốc
 * (`src/components/examples/c-tree-*.tsx`) cộng các kịch bản demo gốc không
 * có: chọn đơn/đa, checkbox cascade + indeterminate, tìm kiếm không dấu,
 * điều khiển từ ngoài, badge, disabled, renderLabel và trạng thái rỗng.
 */

import { useState, type ReactNode } from "react"
import {
  Doc01Icon,
  Image01Icon,
  Pdf01Icon,
  Xls01Icon,
} from "@hugeicons/core-free-icons"

import { AppTree, type AppTreeNode } from "@/components/data-display"
import { Badge } from "@/components/reui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { DemoRow } from "../_components/demo-row"

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("w-full max-w-sm rounded-lg border border-border p-2", className)}>
      {children}
    </div>
  )
}

function StateLine({ label, ids }: { label: string; ids: readonly string[] }) {
  return (
    <p className="font-mono text-[0.6875rem] leading-4 break-all text-muted-foreground">
      {label} = [{ids.join(", ")}]
    </p>
  )
}

// ─── Dữ liệu mẫu ────────────────────────────────────────────────────────────

interface ItemData {
  category: string
  count: number
}

const item = (id: string, code: string, category: string, count: number): AppTreeNode<ItemData> => ({
  id,
  label: `Mục ${code} · ${category}`,
  data: { category, count },
})

const ORGANIZATION: AppTreeNode<ItemData>[] = [
  {
    id: "dept-1",
    label: "Bộ phận Kỹ thuật",
    children: [
      {
        id: "team-fe",
        label: "Nhóm Frontend",
        children: [item("a01", "A-01", "Giao diện", 12), item("a02", "A-02", "Giao diện", 8)],
      },
      { id: "team-be", label: "Nhóm Backend", children: [item("b01", "B-01", "API", 24)] },
    ],
  },
  {
    id: "dept-2",
    label: "Bộ phận Kinh doanh",
    children: [
      {
        id: "team-sales",
        label: "Nhóm Sales",
        children: [item("c01", "C-01", "Khách hàng", 15), item("c02", "C-02", "Khách hàng", 9)],
      },
      { id: "team-ops", label: "Nhóm Vận hành", children: [item("d01", "D-01", "Kho hàng", 4)] },
    ],
  },
  {
    id: "warehouse",
    label: "Kho & vận chuyển",
    children: [
      { id: "cold-1", label: "Kho chính số 1" },
      { id: "packing", label: "Khu đóng gói" },
    ],
  },
  { id: "control", label: "Ban kiểm soát" },
]

const FILE_TYPES = {
  pdf: { icon: Pdf01Icon, className: "text-red-500" },
  docx: { icon: Doc01Icon, className: "text-blue-500" },
  xlsx: { icon: Xls01Icon, className: "text-emerald-600" },
  jpg: { icon: Image01Icon, className: "text-violet-500" },
  png: { icon: Image01Icon, className: "text-violet-500" },
} as const

const file = (id: string, label: string): AppTreeNode => {
  const type = FILE_TYPES[label.split(".").pop() as keyof typeof FILE_TYPES]
  return type ? { id, label, icon: type.icon, iconClassName: type.className } : { id, label }
}

const folder = (id: string, label: string, children: AppTreeNode[]): AppTreeNode => ({
  id,
  label,
  iconClassName: "text-amber-500",
  children,
})

const DOCUMENTS: AppTreeNode[] = [
  folder("legal", "Pháp lý", [
    file("reg", "Giấy chứng nhận đăng ký doanh nghiệp.pdf"),
    file("charter", "Điều lệ công ty.docx"),
  ]),
  folder("projects", "Dự án", [
    file("project-code", "Mã số dự án PRJ-001.pdf"),
    folder("photos", "Tài liệu đính kèm", [
      file("photo-a01", "Ảnh A-01.jpg"),
      file("map", "Bản đồ dự án.png"),
    ]),
  ]),
  folder("books", "Sổ sách", [
    file("journal", "Nhật ký hoạt động 2026.xlsx"),
    file("purchase", "Bảng kê chi phí T9.xlsx"),
  ]),
  file("handover", "Ghi chú bàn giao.txt"),
]

const avatar = (photo: string) => ({
  src: `https://images.unsplash.com/${photo}?w=96&h=96&dpr=2&q=80`,
})

const ORG_CHART: AppTreeNode[] = [
  {
    id: "chair",
    label: "Nguyễn Văn Hùng",
    description: "Chủ tịch công ty",
    avatar: avatar("photo-1507003211169-0a1dd7228f2d"),
    children: [
      {
        id: "director",
        label: "Trần Thị Mai",
        description: "Giám đốc",
        avatar: avatar("photo-1494790108377-be9c29b29330"),
        children: [
          {
            id: "lead-1",
            label: "Lê Minh Tuấn",
            description: "Trưởng nhóm 1",
            avatar: {},
            children: [
              { id: "m-long", label: "Phạm Văn Long", description: "Kỹ sư", avatar: {} },
              { id: "m-lan", label: "Hoàng Thị Lan", description: "Kỹ sư", avatar: {} },
            ],
          },
          {
            id: "accountant",
            label: "Đỗ Thu Hà",
            description: "Kế toán",
            avatar: avatar("photo-1438761681033-6461ffad8d80"),
          },
        ],
      },
      { id: "supervisor", label: "Vũ Đức Thắng", description: "Trưởng ban kiểm soát", avatar: {} },
    ],
  },
]

const PERMISSIONS: AppTreeNode[] = [
  {
    id: "members",
    label: "Quản lý người dùng",
    children: [
      { id: "members.view", label: "Xem danh sách" },
      { id: "members.create", label: "Thêm người dùng" },
      { id: "members.update", label: "Cập nhật hồ sơ" },
      { id: "members.delete", label: "Xoá người dùng" },
    ],
  },
  {
    id: "journal",
    label: "Nhật ký hoạt động",
    children: [
      { id: "journal.view", label: "Xem nhật ký" },
      { id: "journal.write", label: "Ghi nhật ký" },
      { id: "journal.approve", label: "Duyệt nhật ký" },
    ],
  },
  {
    id: "reports",
    label: "Báo cáo",
    children: [
      { id: "reports.declare", label: "Khai báo số liệu" },
      { id: "reports.approve-team", label: "Duyệt cấp nhóm" },
      {
        id: "reports.approve-org",
        label: "Duyệt cấp công ty",
        disabled: true,
        badge: <Badge size="xs" variant="secondary">Chỉ Giám đốc</Badge>,
      },
    ],
  },
  {
    id: "export",
    label: "Xuất dữ liệu",
    children: [
      { id: "export.view", label: "Xem báo cáo" },
      { id: "export.csv", label: "Tải tệp CSV" },
    ],
  },
]

const REGIONS: AppTreeNode[] = [
  {
    id: "phu-tho",
    label: "Phú Thọ",
    children: [
      {
        id: "thanh-son",
        label: "Huyện Thanh Sơn",
        children: [
          { id: "dich-qua", label: "Chi nhánh Địch Quả" },
          { id: "tan-lap", label: "Chi nhánh Tân Lập" },
        ],
      },
      { id: "doan-hung", label: "Huyện Đoan Hùng", children: [{ id: "chi-dam", label: "Chi nhánh Chí Đám" }] },
    ],
  },
  {
    id: "dak-lak",
    label: "Đắk Lắk",
    children: [
      {
        id: "krong-pac",
        label: "Huyện Krông Pắc",
        children: [
          { id: "ea-kly", label: "Văn phòng Ea Kly" },
          { id: "ea-phe", label: "Văn phòng Ea Phê" },
        ],
      },
    ],
  },
  {
    id: "ha-noi",
    label: "Hà Nội",
    children: [
      { id: "soc-son", label: "Huyện Sóc Sơn", children: [{ id: "minh-phu", label: "Văn phòng Minh Phú" }] },
      { id: "me-linh", label: "Huyện Mê Linh", children: [{ id: "me-linh-hoa", label: "Văn phòng Mê Linh" }] },
    ],
  },
]

function findNode<T>(nodes: readonly AppTreeNode<T>[], id?: string): AppTreeNode<T> | undefined {
  for (const node of nodes) {
    if (node.id === id) return node
    const nested = node.children && findNode(node.children, id)
    if (nested) return nested
  }
  return undefined
}

const ITEM_BADGES: AppTreeNode[] = [
  {
    id: "group-pt",
    label: "Nhóm PT-001",
    badge: <Badge size="xs" variant="success-light">Đang hoạt động</Badge>,
    children: [
      { id: "z-a01", label: "Mục A-01", badge: <span className="text-xs text-muted-foreground tabular-nums">12</span> },
      { id: "z-a02", label: "Mục A-02", badge: <span className="text-xs text-muted-foreground tabular-nums">8</span> },
      {
        id: "z-a03",
        label: "Mục A-03",
        description: "Đang tranh chấp phạm vi",
        disabled: true,
        badge: <Badge size="xs" variant="warning-light">Tạm khoá</Badge>,
      },
    ],
  },
  {
    id: "group-dl",
    label: "Nhóm DL-014",
    badge: <Badge size="xs" variant="secondary">Chờ duyệt</Badge>,
    children: [
      { id: "z-b01", label: "Mục B-01", badge: <span className="text-xs text-muted-foreground tabular-nums">31</span> },
    ],
  },
]

// ─── Demo có state ───────────────────────────────────────────────────────────

function SingleSelectionDemo() {
  const [selected, setSelected] = useState<string[]>(["a01"])
  const node = findNode(ORGANIZATION, selected[0])

  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
      <Panel>
        <AppTree
          nodes={ORGANIZATION}
          selectionMode="single"
          selectedIds={selected}
          onSelectedIdsChange={setSelected}
          defaultExpandedIds={["dept-1", "team-fe"]}
          showIcons
        />
      </Panel>
      <aside className="h-fit rounded-lg border border-dashed border-border px-3 py-2.5 text-xs leading-5">
        {node ? (
          <>
            <p className="font-semibold">{node.label}</p>
            {node.data ? (
              <p className="text-muted-foreground">
                {node.data.category} · {node.data.count.toLocaleString("vi-VN")} mục
              </p>
            ) : (
              <p className="text-muted-foreground">{node.children?.length ?? 0} mục con</p>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">Chưa chọn nút nào</p>
        )}
      </aside>
    </div>
  )
}

function MultipleSelectionDemo() {
  const [selected, setSelected] = useState<string[]>([])

  return (
    <div className="space-y-2.5">
      <Panel>
        <AppTree
          nodes={ORGANIZATION}
          selectionMode="multiple"
          selectedIds={selected}
          onSelectedIdsChange={setSelected}
          defaultExpandedIds="all"
        />
      </Panel>
      <StateLine label="selectedIds" ids={selected} />
    </div>
  )
}

function CascadeCheckDemo() {
  const [checked, setChecked] = useState<string[]>(["members.view", "journal.view", "journal.write"])

  return (
    <div className="space-y-2.5">
      <Panel>
        <AppTree
          nodes={PERMISSIONS}
          checkable
          checkedIds={checked}
          onCheckedIdsChange={setChecked}
          defaultExpandedIds={["members", "reports"]}
          showExpandControls
          aria-label="Quyền của vai trò Trưởng nhóm"
        />
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setChecked([])}>
          Bỏ chọn tất cả
        </Button>
        <span className="text-xs text-muted-foreground tabular-nums">{checked.length} quyền</span>
      </div>
      <StateLine label="checkedIds" ids={checked} />
    </div>
  )
}

function IndependentCheckDemo() {
  const [checked, setChecked] = useState<string[]>(["dept-1"])

  return (
    <div className="space-y-2.5">
      <Panel>
        <AppTree
          nodes={ORGANIZATION}
          checkable
          checkStrategy="independent"
          selectionMode="single"
          checkedIds={checked}
          onCheckedIdsChange={setChecked}
          defaultExpandedIds={["dept-1"]}
        />
      </Panel>
      <StateLine label="checkedIds" ids={checked} />
    </div>
  )
}

function ExternalControlDemo() {
  const [expanded, setExpanded] = useState<string[]>(["phu-tho"])
  const [query, setQuery] = useState("")
  const [clicked, setClicked] = useState<string>()

  return (
    <div className="space-y-3">
      <div className="flex max-w-sm flex-wrap items-center gap-2">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ô tìm của màn hình, vd: chi nhánh"
          className="h-7 min-w-0 flex-1 rounded-md text-sm"
        />
        <Button variant="outline" size="sm" onClick={() => setExpanded(["dak-lak", "krong-pac"])}>
          Mở Đắk Lắk
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setExpanded([])}>
          Thu gọn
        </Button>
      </div>
      <Panel>
        <AppTree
          nodes={REGIONS}
          expandedIds={expanded}
          onExpandedIdsChange={setExpanded}
          searchValue={query}
          onNodeClick={(node) => setClicked(node.label)}
          toggleIcon="plus-minus"
          showGuides
        />
      </Panel>
      <StateLine label="expandedIds" ids={expanded} />
      <p className="font-mono text-[0.6875rem] text-muted-foreground">onNodeClick → {clicked ?? "—"}</p>
    </div>
  )
}

const PROPS: Array<[string, string, string]> = [
  ["nodes", "AppTreeNode<T>[]", "id, label, description, icon, iconClassName, avatar, badge, disabled, children, data"],
  ["aria-label", "string", "Tên cây cho screen reader; mặc định 'Cây dữ liệu'"],
  ["indent", "number", "Thụt mỗi cấp (px), mặc định 20"],
  ["toggleIcon", "chevron · plus-minus", "Icon mở/đóng thư mục"],
  ["showGuides", "boolean", "Đường gióng dọc, tự canh theo toggleIcon và indent"],
  ["showIcons", "boolean", "Icon thư mục (mở/đóng) và tệp mặc định"],
  ["expandedIds / defaultExpandedIds", "string[] · 'all'", "Controlled / uncontrolled; 'all' mở mọi thư mục"],
  ["onExpandedIdsChange", "(ids) => void", "Không bắn cho mở rộng tạm thời lúc đang tìm"],
  ["selectionMode", "none · single · multiple", "multiple: Ctrl/⌘ + bấm, Shift + bấm, Shift + mũi tên, Ctrl + A"],
  ["selectedIds / defaultSelectedIds", "string[]", "Nút disabled bị loại khỏi lựa chọn"],
  ["checkable", "boolean", "Checkbox trên hàng; Space để đánh dấu"],
  ["checkStrategy", "cascade · leaf · independent", "cascade: thư mục suy ra từ lá (có indeterminate) · leaf: chỉ lá có ô · independent: mỗi nút riêng"],
  ["checkedIds / defaultCheckedIds", "string[]", "cascade/leaf chỉ chứa id lá"],
  ["onNodeClick", "(node) => void", "Bấm hoặc Enter trên hàng, kể cả thư mục"],
  ["searchable", "boolean", "Ô tìm dựng sẵn, debounce 200ms"],
  ["searchValue / onSearchValueChange", "string", "Từ khoá điều khiển từ ô tìm bên ngoài"],
  ["showExpandControls", "boolean", "Nút mở rộng / thu gọn tất cả"],
  ["renderLabel", "(ctx) => ReactNode", "Thay phần chữ; ctx: node, level, isFolder, isExpanded, isSelected, checkState, isMatch, query"],
  ["emptyText", "ReactNode", "Nội dung khi nodes rỗng"],
  ["className / treeClassName", "string", "Khung ngoài / vùng danh sách (đặt max-h + overflow-auto để cuộn riêng)"],
]

const KEYS: Array<[string, string]> = [
  ["↑ ↓", "Hàng trước / sau"],
  ["→ ←", "Mở thư mục hoặc xuống con đầu / đóng hoặc lên cha"],
  ["Home End", "Hàng đầu / cuối"],
  ["Enter", "Bấm hàng: mở/đóng thư mục, chọn, gọi onNodeClick"],
  ["Space", "Đánh dấu khi checkable, ngược lại như Enter"],
  ["Ctrl/⌘ + Space · Shift + ↑↓ · Ctrl/⌘ + A", "Chọn nhiều (selectionMode='multiple')"],
]

export function AppTreeShowcase() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-base font-semibold tracking-tight">Hiển thị</h2>
        <div>
          <DemoRow
            title="Đường gióng + chevron"
            source="c-tree-2"
            hint="Đường gióng dọc nối từ toggle của cấp cha xuống các con; tự canh theo indent."
            code={`<AppTree nodes={nodes} showGuides\n  defaultExpandedIds={["dept-1", "team-fe"]} />`}
          >
            <Panel>
              <AppTree nodes={ORGANIZATION} showGuides defaultExpandedIds={["dept-1", "team-fe", "dept-2"]} />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Icon thư mục / tệp"
            source="c-tree-3"
            hint="showIcons: thư mục đổi icon theo trạng thái mở/đóng, lá dùng icon tệp. Nút có icon riêng thì giữ icon của nó."
            code={`<AppTree nodes={nodes} showGuides showIcons />`}
          >
            <Panel>
              <AppTree nodes={ORGANIZATION} showGuides showIcons defaultExpandedIds={["dept-1", "team-fe"]} />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Toggle cộng / trừ"
            source="c-tree-4"
            hint="toggleIcon='plus-minus' — đường gióng và thụt lá tự canh lại theo cỡ icon."
            code={`<AppTree nodes={nodes} toggleIcon="plus-minus"\n  showGuides showIcons />`}
          >
            <Panel>
              <AppTree
                nodes={ORGANIZATION}
                toggleIcon="plus-minus"
                showGuides
                showIcons
                defaultExpandedIds={["dept-2", "team-sales"]}
              />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Trình duyệt tệp"
            source="c-tree-5"
            hint="Icon + màu khai báo trên từng nút (icon, iconClassName). Thư mục chỉ cần iconClassName để giữ icon mở/đóng tự động."
            code={`const file = (id, label) => ({ id, label,\n  icon: Pdf01Icon, iconClassName: "text-red-500" })\nconst folder = (id, label, children) => ({ id, label,\n  iconClassName: "text-amber-500", children })\n\n<AppTree nodes={docs} showIcons defaultExpandedIds="all" />`}
          >
            <Panel>
              <AppTree nodes={DOCUMENTS} showIcons defaultExpandedIds={["legal", "projects", "photos"]} />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Sơ đồ tổ chức"
            source="c-tree-6"
            hint="avatar + description: ảnh lỗi hoặc không có src thì hiện chữ cái đầu. Description được nối vào hàng qua aria-describedby."
            code={`{ id: "director", label: "Trần Thị Mai",\n  description: "Giám đốc",\n  avatar: { src: url }, children: [...] }\n\n<AppTree nodes={org} indent={24} />`}
          >
            <Panel>
              <AppTree nodes={ORG_CHART} indent={24} defaultExpandedIds={["chair", "director", "lead-1"]} />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Badge cuối hàng + disabled"
            hint="badge nhận ReactNode bất kỳ. disabled kế thừa xuống nhánh con: mờ, không bấm được, bị loại khỏi chọn/đánh dấu."
            code={`{ id: "z-a03", label: "Mục A-03", disabled: true,\n  badge: <Badge size="xs" variant="warning-light">Tạm khoá</Badge> }`}
          >
            <Panel>
              <AppTree nodes={ITEM_BADGES} defaultExpandedIds="all" selectionMode="single" />
            </Panel>
          </DemoRow>

          <DemoRow
            title="renderLabel"
            hint="Thay phần chữ, giữ nguyên toggle/checkbox/icon/badge. ctx.node.data mang payload generic (ở đây ItemData)."
            code={`<AppTree<ItemData> nodes={items}\n  renderLabel={({ node, isFolder }) => (...)} />`}
          >
            <Panel>
              <AppTree
                nodes={ORGANIZATION}
                defaultExpandedIds={["dept-1", "team-fe", "team-be"]}
                renderLabel={({ node, isFolder, level }) =>
                  node.data ? (
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate">{node.label}</span>
                      <span className="shrink-0 font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
                        {node.data.count.toLocaleString("vi-VN")} mục
                      </span>
                    </span>
                  ) : (
                    <span className={cn("truncate", level === 0 && "font-medium")}>
                      {node.label}
                      {isFolder && (
                        <span className="ms-1.5 text-xs text-muted-foreground">({node.children?.length})</span>
                      )}
                    </span>
                  )
                }
              />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Trạng thái rỗng"
            hint="nodes rỗng hiện emptyText (mặc định lấy từ i18n)."
            code={`<AppTree nodes={[]} emptyText="Chưa có bộ phận nào" />`}
          >
            <Panel>
              <AppTree nodes={[]} emptyText="Chưa có bộ phận nào" />
            </Panel>
          </DemoRow>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold tracking-tight">Tương tác</h2>
        <div>
          <DemoRow
            title="Checkbox chỉ ở lá"
            source="c-tree-7"
            hint="checkStrategy='leaf': thư mục không có ô. Bấm hàng lá, bấm ô hoặc Space đều đánh dấu."
            code={`<AppTree nodes={permissions} checkable\n  checkStrategy="leaf" toggleIcon="plus-minus"\n  defaultCheckedIds={["members.view"]} />`}
          >
            <Panel>
              <AppTree
                nodes={PERMISSIONS}
                checkable
                checkStrategy="leaf"
                toggleIcon="plus-minus"
                indent={24}
                defaultExpandedIds={["members", "journal"]}
                defaultCheckedIds={["members.view", "journal.view", "journal.write"]}
              />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Checkbox cascade + indeterminate"
            hint="Mặc định của checkable. Thư mục = trạng thái gộp của toàn bộ lá; bấm thư mục đánh dấu/bỏ cả nhánh. Lá disabled ('Duyệt cấp công ty') giữ nguyên. checkedIds chỉ chứa lá."
            code={`const [checked, setChecked] = useState<string[]>([])\n<AppTree nodes={permissions} checkable\n  checkedIds={checked} onCheckedIdsChange={setChecked}\n  showExpandControls />`}
          >
            <CascadeCheckDemo />
          </DemoRow>

          <DemoRow
            title="Checkbox độc lập + chọn đơn"
            hint="checkStrategy='independent': mọi nút có ô riêng, không lan truyền. Bật cùng selectionMode thì bấm hàng để chọn, bấm ô hoặc Space để đánh dấu."
            code={`<AppTree nodes={nodes} checkable\n  checkStrategy="independent" selectionMode="single" />`}
          >
            <IndependentCheckDemo />
          </DemoRow>

          <DemoRow
            title="Chọn đơn — master/detail"
            hint="selectionMode='single': Ctrl/Shift không tạo đa lựa chọn. Parent giữ selectedIds để hiện chi tiết."
            code={`const [selected, setSelected] = useState(["a01"])\n<AppTree nodes={nodes} selectionMode="single"\n  selectedIds={selected}\n  onSelectedIdsChange={setSelected} />`}
          >
            <SingleSelectionDemo />
          </DemoRow>

          <DemoRow
            title="Chọn nhiều"
            hint="Ctrl/⌘ + bấm để thêm/bớt, Shift + bấm hoặc Shift + ↑↓ để chọn dải, Ctrl/⌘ + A chọn tất cả hàng đang hiện."
            code={`<AppTree nodes={nodes} selectionMode="multiple"\n  onSelectedIdsChange={setSelected} />`}
          >
            <MultipleSelectionDemo />
          </DemoRow>

          <DemoRow
            title="Tìm kiếm không dấu"
            hint={
              <>
                Thử gõ <code>dak lak</code>, <code>chi nhanh</code> hoặc <code>ha noi</code>. Nhánh chứa kết quả tự mở, phần khớp được tô;
                nút khớp giữ cả nhánh con. Xoá từ khoá thì trạng thái mở rộng trở lại như trước khi tìm.
              </>
            }
            code={`<AppTree nodes={regions} searchable\n  showExpandControls showGuides />`}
          >
            <Panel>
              <AppTree nodes={REGIONS} searchable showExpandControls showGuides defaultExpandedIds={["phu-tho"]} />
            </Panel>
          </DemoRow>

          <DemoRow
            title="Điều khiển từ ngoài"
            hint="expandedIds controlled bởi nút ngoài; searchValue nối với ô tìm có sẵn trên toolbar màn hình; onNodeClick nhận cả thư mục."
            code={`<AppTree nodes={regions}\n  expandedIds={expanded} onExpandedIdsChange={setExpanded}\n  searchValue={query}\n  onNodeClick={(node) => openDetail(node.id)} />`}
          >
            <ExternalControlDemo />
          </DemoRow>

          <DemoRow
            title="Cuộn trong khung cố định"
            hint="treeClassName cho vùng danh sách — ô tìm và nút điều khiển đứng yên khi cuộn."
            code={`<AppTree nodes={nodes} searchable showExpandControls\n  defaultExpandedIds="all"\n  treeClassName="max-h-56 overflow-y-auto" />`}
          >
            <Panel>
              <AppTree
                nodes={REGIONS}
                searchable
                showExpandControls
                showIcons
                defaultExpandedIds="all"
                treeClassName="max-h-56 overflow-y-auto"
              />
            </Panel>
          </DemoRow>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Props</h2>
          <div className="mt-3 overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Prop</th>
                  <th className="px-3 py-2 font-medium">Kiểu</th>
                  <th className="px-3 py-2 font-medium">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PROPS.map(([name, type, note]) => (
                  <tr key={name}>
                    <td className="px-3 py-2 font-mono whitespace-nowrap">{name}</td>
                    <td className="px-3 py-2 font-mono text-muted-foreground">{type}</td>
                    <td className="px-3 py-2 leading-5">{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h2 className="text-base font-semibold tracking-tight">Bàn phím</h2>
          <dl className="mt-3 divide-y divide-border rounded-lg border border-border text-xs">
            {KEYS.map(([keys, action]) => (
              <div key={keys} className="grid gap-0.5 px-3 py-2">
                <dt className="font-mono text-foreground">{keys}</dt>
                <dd className="leading-5 text-muted-foreground">{action}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  )
}
