"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  applyAppearanceToDocument,
  APPEARANCE_STORAGE_KEY,
  DEFAULT_BRAND,
  DEFAULT_SIDEBAR_STYLE,
  type BrandColor,
  type SidebarStyle,
} from "@/config/appearance";

/**
 * Kiểu nền sidebar + màu thương hiệu — state UI toàn app, đúng phạm vi
 * Zustand `src/store/` theo ADR-001 (không phải server state, không
 * tree-scoped provider).
 *
 * Áp dụng thay đổi lên `<html>` ngay trong action, không qua `useEffect` —
 * tránh render dây chuyền và giữ đồng bộ tức thời với thao tác của người dùng.
 * `src/app/layout.tsx` chèn thêm một script chặn render đọc cùng khoá
 * localStorage này để không nháy giao diện ở lần tải trang đầu.
 */
type AppearanceState = {
  sidebarStyle: SidebarStyle;
  brand: BrandColor;
  setSidebarStyle: (style: SidebarStyle) => void;
  setBrand: (brand: BrandColor) => void;
};

export const useAppearanceStore = create<AppearanceState>()(
  persist(
    (set) => ({
      sidebarStyle: DEFAULT_SIDEBAR_STYLE,
      brand: DEFAULT_BRAND,

      setSidebarStyle: (sidebarStyle) =>
        set((state) => {
          applyAppearanceToDocument(sidebarStyle, state.brand);
          return { sidebarStyle };
        }),

      setBrand: (brand) =>
        set((state) => {
          applyAppearanceToDocument(state.sidebarStyle, brand);
          return { brand };
        }),
    }),
    {
      name: APPEARANCE_STORAGE_KEY,
      // Giá trị áp trước hydrate (từ script chặn render) có thể lệch nếu
      // localStorage đổi ở tab khác — đồng bộ lại đúng theo state đã rehydrate.
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Đổi tên khoá "forest" → "primary" — dữ liệu cũ trong localStorage
        // của người đã dùng trước đợt đổi này vẫn còn giá trị cũ, không còn
        // khớp BrandColor nên picker sẽ không highlight được lựa chọn nào.
        const brand = (state.brand as string) === "forest" ? DEFAULT_BRAND : state.brand;
        if (brand !== state.brand) useAppearanceStore.setState({ brand });
        applyAppearanceToDocument(state.sidebarStyle, brand);
      },
    },
  ),
);
