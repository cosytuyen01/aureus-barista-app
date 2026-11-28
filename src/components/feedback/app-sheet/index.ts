/**
 * Hệ `AppSheet` — sheet dùng chung cho toàn app.
 *
 * Tách riêng khỏi `components/ui/sheet.tsx` (shadcn gốc) để không bị ghi đè
 * mỗi lần cài lại component shadcn. `sheet-primitives.tsx` là bản copy riêng,
 * khác bản gốc ở prop `hideOverlay` cho lớp overlay dùng chung.
 */

export {
  AppSheet,
  AppSheetContent,
  type AppSheetProps,
  type AppSheetContentProps,
  type AppSheetPlacement,
  type AppSheetVariant,
} from "./app-sheet"
export { AppSheetStackHost } from "./app-sheet-stack-host"
export { useAppSheetStore } from "./app-sheet-store"
