/**
 * Density and sticky presentation tokens.
 *
 * `compact` mirrors AdminDataGrid cell sx (12px Inter, body lineHeight 1,
 * head lineHeight 1.25 / weight 600, row 32px, padding 4×12).
 */

import type { Column, Row, RowData } from "@tanstack/react-table";

import {
  appDataTableBodyTypeClass,
  appDataTableHeadTypeClass,
} from "@/lib/table/admin-grid-surface";
import type { ColumnAlign, Density } from "@/types/table";
import { cn } from "@/lib/utils";

export const DENSITY_VALUES: Density[] = ["compact", "comfortable", "spacious"];

interface DensityTokens {
  cell: string;
  head: string;
  /**
   * Padding cho trigger dropdown trong header (sort/pin/hide) — PHẢI khớp
   * đúng padding ngang của `head` ở trên, không hardcode riêng một số khác.
   *
   * Trigger phủ trọn `<th>` bằng `position: absolute; inset: 0` (không phải
   * `width: 100%` bình thường) rồi tự padding lại để label/chevron cách đều
   * hai mép. Từng thử "margin âm + padding cùng số, không set width tường
   * minh" để nền hover phủ kín cả ô — nhưng `display: flex` với `width: auto`
   * co theo NỘI DUNG (shrink-to-fit) chứ không giãn hết khung cha, nên cột
   * càng rộng thì trigger càng ngắn lại, chevron tụt hẳn về gần label thay vì
   * dạt sang mép phải. `absolute inset-0` không có sự mơ hồ đó — kích thước
   * luôn bằng đúng khung chứa, bất kể nội dung bên trong. Không tính động
   * bằng `px-${n}` được vì Tailwind cần thấy class name tĩnh lúc build để
   * sinh CSS.
   */
  headMenuInset: string;
  rowHeight: number;
}

/** Keep Inter on non-compact tiers without pulling body 12px contract. */
function withInter(rest: string) {
  return cn(
    "font-[family-name:var(--font-inter),var(--font-sans),system-ui,sans-serif]",
    rest,
  );
}

const densityTokens: Record<Density, DensityTokens> = {
  // Parity useAdminTable: fontSize 0.75rem, body LH 1, head LH 1.25 / fw 600.
  compact: {
    cell: cn(
      // Height/padding applied via `appDataTableBodyCellStyle` on the td —
      // keep class lean so Tailwind py/h does not fight inline token styles.
      "box-border overflow-hidden whitespace-nowrap align-middle",
      appDataTableBodyTypeClass,
    ),
    head: cn(
      // Beat TableHead defaults (h-8/min-h-8) — ADG header is locked at 32px.
      "box-border !h-[32px] !max-h-[32px] !min-h-[32px] overflow-hidden whitespace-nowrap !px-3 !py-1",
      appDataTableHeadTypeClass,
    ),
    headMenuInset: "px-3",
    rowHeight: 32,
  },
  comfortable: {
    cell: cn(
      "box-border px-3 py-2",
      withInter("text-sm !leading-5 font-normal"),
    ),
    head: cn(
      "box-border h-10 px-3",
      withInter("text-sm !leading-5 font-semibold"),
    ),
    headMenuInset: "px-3",
    rowHeight: 40,
  },
  spacious: {
    cell: cn(
      "box-border px-4 py-3.5",
      withInter("text-sm !leading-6 font-normal"),
    ),
    head: cn(
      "box-border h-12 px-4",
      withInter("text-sm !leading-6 font-semibold"),
    ),
    headMenuInset: "px-4",
    rowHeight: 52,
  },
};

export function getDensityCellClass(density: Density | undefined) {
  return densityTokens[density ?? "compact"]?.cell ?? densityTokens.compact.cell;
}

export function getDensityHeadClass(density: Density | undefined) {
  return densityTokens[density ?? "compact"]?.head ?? densityTokens.compact.head;
}

export function getDensityHeadMenuInsetClass(density: Density | undefined) {
  return (
    densityTokens[density ?? "compact"]?.headMenuInset ??
    densityTokens.compact.headMenuInset
  );
}

export function getDensityRowHeight(density: Density | undefined) {
  return (
    densityTokens[density ?? "compact"]?.rowHeight ?? densityTokens.compact.rowHeight
  );
}

export function getNextDensity(density: Density): Density {
  const index = DENSITY_VALUES.indexOf(density);
  return DENSITY_VALUES[(index + 1) % DENSITY_VALUES.length] ?? "comfortable";
}

const alignClasses: Record<ColumnAlign, string> = {
  left: "text-left justify-start",
  center: "text-center justify-center",
  right: "text-right justify-end",
};

export function getAlignClass(align: ColumnAlign | undefined) {
  return align ? alignClasses[align] : alignClasses.left;
}

// ─── Quy ước căn lề cột ──────────────────────────────────────────────────────

/**
 * QUY ƯỚC CHUNG của hệ thống bảng:
 *
 *   - HEADER: tiêu đề LUÔN căn giữa (xử lý tại DataTableHead/HeadMenu, không
 *     qua map này).
 *   - BODY + FOOTER:
 *     1. `meta.align` khai tay trên column def → LUÔN thắng (escape hatch cho
 *        các ngoại lệ: cột badge số muốn giữa, mã SKU dạng số muốn trái...).
 *     2. Cột SỐ (giá trị mẫu đầu tiên khác rỗng là `number`) → căn PHẢI.
 *     3. Còn lại → căn TRÁI.
 *
 * Cột số thứ tự / checkbox / actions không qua đây: meta của chúng đã khai
 * `align: "center"` sẵn trong `use-table-display-columns`.
 *
 * Suy ra kiểu bằng cách lấy mẫu tối đa 50 dòng đầu thay vì bắt màn hình khai
 * `meta.align: "right"` cho từng cột tiền/số — trước đây việc đó làm tay ở
 * mọi màn, sót chỗ nào là cột đó lệch quy ước.
 */
const ALIGN_SAMPLE_ROWS = 50;

export function resolveColumnAlignments<TData extends RowData>(
  columns: Column<TData, unknown>[],
  rows: Row<TData>[],
): ReadonlyMap<string, ColumnAlign> {
  const map = new Map<string, ColumnAlign>();
  for (const column of columns) {
    const explicit = column.columnDef.meta?.align;
    if (explicit) {
      map.set(column.id, explicit);
      continue;
    }
    // Display column (select/expand/actions...) không có accessor — không
    // sample được, về trái trừ khi meta đã khai (đã xử lý ở trên).
    if (!column.accessorFn) {
      map.set(column.id, "left");
      continue;
    }
    let align: ColumnAlign = "left";
    const limit = Math.min(rows.length, ALIGN_SAMPLE_ROWS);
    for (let i = 0; i < limit; i++) {
      const value = rows[i].getValue<unknown>(column.id);
      if (value == null || value === "") continue;
      // Giá trị mẫu ĐẦU TIÊN quyết định cho cả cột — trộn kiểu trong một cột
      // là lỗi dữ liệu, không phải chuyện căn lề phải dung hoà.
      align = typeof value === "number" ? "right" : "left";
      break;
    }
    map.set(column.id, align);
  }
  return map;
}
