/**
 * Cấu hình đổi giao diện: kiểu nền sidebar + màu thương hiệu.
 *
 * Cả hai đều là thuộc tính `data-*` trên `<html>` — tra cứu trong
 * `src/styles/globals.css`. File này chỉ giữ danh sách giá trị hợp lệ + nhãn
 * hiển thị, dùng chung giữa store (`src/store/appearance-store.ts`) và UI
 * (`src/components/data-entry/appearance-picker.tsx`), để không lặp lại
 * danh sách ở hai nơi.
 */

export const SIDEBAR_STYLES = ["default", "solid", "gradient", "tint"] as const;
export type SidebarStyle = (typeof SIDEBAR_STYLES)[number];

export const SIDEBAR_STYLE_OPTIONS: Record<SidebarStyle, { label: string; description: string }> = {
  default: { label: "Mặc định", description: "Nền hiện tại, đổi theo sáng/tối" },
  solid: { label: "Đặc tối", description: "Mảng mực đặc, cố định dù đổi sáng/tối" },
  gradient: { label: "Gradient thương hiệu", description: "Dải màu nghiêng theo màu thương hiệu" },
  tint: { label: "Nhạt màu nhấn", description: "Nền pha loãng từ màu thương hiệu" },
};

export const BRAND_COLORS = ["primary", "amber", "terracotta", "ocean"] as const;
export type BrandColor = (typeof BRAND_COLORS)[number];

export const BRAND_COLOR_OPTIONS: Record<BrandColor, { label: string }> = {
  primary: { label: "Chủ đạo" },
  amber: { label: "Hổ phách" },
  terracotta: { label: "Đất nung" },
  ocean: { label: "Biển" },
};

export const DEFAULT_SIDEBAR_STYLE: SidebarStyle = "default";
export const DEFAULT_BRAND: BrandColor = "primary";

export const APPEARANCE_STORAGE_KEY = "app-appearance";

function isSidebarStyle(value: unknown): value is SidebarStyle {
  return typeof value === "string" && (SIDEBAR_STYLES as readonly string[]).includes(value);
}

function isBrandColor(value: unknown): value is BrandColor {
  return typeof value === "string" && (BRAND_COLORS as readonly string[]).includes(value);
}

/** Ghi thuộc tính lên `<html>`. Bỏ hẳn attribute khi bằng giá trị mặc định — CSS coi vắng mặt là "mặc định". */
export function applyAppearanceToDocument(sidebarStyle: SidebarStyle, brand: BrandColor): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (sidebarStyle === DEFAULT_SIDEBAR_STYLE) root.removeAttribute("data-sidebar-style");
  else root.setAttribute("data-sidebar-style", sidebarStyle);

  if (brand === DEFAULT_BRAND) root.removeAttribute("data-brand");
  else root.setAttribute("data-brand", brand);
}

/**
 * Script chặn render, chạy trước hydrate để tránh nháy giao diện (FOUC) —
 * cùng cơ chế `createThemeInitScript` (`src/components/theme-provider.tsx`)
 * dùng cho dark/light, nhưng cho 2 thuộc tính này.
 * Đọc thẳng localStorage bằng JS thuần vì chưa có React ở thời điểm này.
 * Đặt `try/catch` vì `localStorage` có thể ném lỗi ở chế độ duyệt web riêng tư.
 */
export const APPEARANCE_INIT_SCRIPT = `(function(){try{
  var raw = localStorage.getItem(${JSON.stringify(APPEARANCE_STORAGE_KEY)});
  var state = raw ? JSON.parse(raw).state : null;
  var style = state && state.sidebarStyle;
  var brand = state && state.brand;
  if (style && style !== ${JSON.stringify(DEFAULT_SIDEBAR_STYLE)}) {
    document.documentElement.setAttribute('data-sidebar-style', style);
  }
  if (brand && brand !== ${JSON.stringify(DEFAULT_BRAND)}) {
    document.documentElement.setAttribute('data-brand', brand);
  }
}catch(e){}})();`;

export { isSidebarStyle, isBrandColor };
