/**
 * Public surface for the generic Excel actions toolbar entry point.
 *
 * Caller truyền labels + handlers; component chỉ validate extension + size rồi
 * delegate toàn bộ business logic (parse, validate, persist) về caller. Đây là
 * lý do `onDownloadTemplate` và `onImportFile` là `(file) => Promise<void>` —
 * component không cần biết schema employee, task, hay product.
 *
 * Labels tự đọc từ nhóm `excelActions` trong `TableLocalization` (xem
 * `@/types/table`) bên trong nếu caller không truyền.
 */

import type { TableExcelActionsStrings } from "@/types/table";

export type TableExcelActionsLabels = TableExcelActionsStrings;

export interface TableExcelActionsProps {
  /** Optional — nếu không truyền, tự đọc từ localization của bảng. */
  labels?: TableExcelActionsLabels;
  disabled?: boolean;
  loading?: boolean;
  importAccept?: string;
  maxImportBytes?: number;
  onDownloadTemplate?: () => Promise<void> | void;
  onImportFile?: (file: File) => Promise<void> | void;
  onError?: (kind: "template" | "import", error: unknown) => void;
}
