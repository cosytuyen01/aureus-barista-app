/**
 * Admin grid design tokens — nguồn duy nhất cho kích thước/typography của
 * bảng.
 *
 * Được dùng bởi: `lib/table/admin-grid-surface.ts` (class + inline style của
 * AppDataTable), `hooks/table/use-table-core.ts` (sàn độ rộng cột theo nhãn
 * header), `components/data-table/hooks/use-row-virtualizer.ts`.
 *
 * Màu KHÔNG khai ở đây — nằm ở biến CSS `--grid-*` trong file theme của app,
 * để đổi theme sáng/tối không phải build lại JS.
 */

export const gridFont = {
  family: "var(--font-inter), var(--font-sans), system-ui, sans-serif",
  size: 12,
} as const;

/** Bề rộng (px) vạch dọc ở mép trái ô đầu tiên, đánh dấu trạng thái hàng. */
export const gridRowAccent = {
  hoverWidthPx: 2,
  selectedWidthPx: 2,
  focusedWidthPx: 3,
} as const;

/**
 * ┌─ Đổi chiều cao hàng ──────────────────────────────────────────────────┐
 * │  Tăng/giảm `cellPaddingY` (padding trên + dưới mỗi ô).                │
 * │  Chiều cao hàng ≈ max(rowMinHeight, cellPaddingY×2 + fontSize)        │
 * └───────────────────────────────────────────────────────────────────────┘
 */
export const gridSize = {
  /** ↕ Padding dọc ô body/header (px). */
  cellPaddingY: 4,
  /** ↔ Padding ngang ô body/header (px). */
  cellPaddingX: 12,
  /** Chiều cao tối thiểu hàng body (px). */
  rowMinHeight: 32,
  /** Chiều cao cố định hàng header (px). */
  headerHeight: 32,
  /** Bottom toolbar / thanh phân trang. */
  paginationBarHeight: 36,
  /** Nút số trang — vuông gọn (width = height). */
  paginationItemSize: 22,
  paginationItemRadius: 4,
} as const;

export const gridPagination = {
  /** Options + page size mặc định cho mọi bảng admin. */
  pageSizeOptions: [50, 100, 200] as const,
  defaultPageSize: 50,
  /** Số trang hiển thị hai bên trang hiện tại; phần còn lại gom thành "…". */
  siblingCount: 1,
  /** Số trang luôn hiển thị ở đầu / cuối dải trang. */
  boundaryCount: 1,
} as const;

/** Ước lượng min-width cột theo text tiêu đề (font 12px + padding + icon sort). */
export const gridHeaderSizing = {
  charWidthPx: 8.5,
  /** padding ngang ô header */
  extraPx: 24,
  /** thêm khi cột có sort */
  sortIconPx: 12,
  minColumnPx: 72,
} as const;

export function minColumnSizeForHeader(
  label: string,
  floor: number = gridHeaderSizing.minColumnPx,
  sortExtra: number = gridHeaderSizing.sortIconPx,
): number {
  if (!label) return floor;
  return Math.max(
    floor,
    Math.ceil(label.length * gridHeaderSizing.charWidthPx) +
      gridHeaderSizing.extraPx +
      sortExtra,
  );
}
