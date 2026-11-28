/**
 * Hợp đồng trình bày dùng chung cho các cấp chi tiết trên mobile.
 *
 * Một cấp đang mở đăng ký `MobileScreenDescriptor` vào provider; provider chỉ
 * lo phần TRÌNH BÀY (đầu trang Back + tiêu đề, nút Tuỳ chọn). Nguồn sự thật của
 * việc điều hướng vẫn là `useMobileStack` — descriptor chỉ mang nhãn và
 * callback, không sao chép trạng thái URL.
 *
 * `ownerKey` là khoá sở hữu: route + tenant + phạm vi HTX + đường đi cấp hiện
 * tại. Đổi bất kỳ thành phần nào thì descriptor cũ không còn hợp lệ.
 */

import type { IconName } from "@/components/general/app-huge-icon"

/**
 * Một thao tác của cấp hiện tại, hiện trong sheet Tuỳ chọn.
 *
 * `run` chỉ chạy SAU khi sheet đã đóng xong (xem `onAfterClose` của
 * `AppSheet`) và sau khi kiểm tra lại chủ sở hữu + quyền — không chạy trong
 * effect cleanup để tránh StrictMode gọi lại.
 *
 * Khi tách danh sách thao tác ra biến riêng (không inline trong descriptor),
 * PHẢI khai báo kiểu `MobileScreenAction[]` — không khai báo thì TypeScript
 * suy ra literal type chỉ gồm các field thực sự dùng, và chỗ map sang type
 * khác (vd `ActionItem`) sẽ không đọc được `action.disabled`.
 */
export type MobileScreenAction = {
  id: string
  label: string
  icon?: IconName
  /** Thao tác phá huỷ (xoá) — luôn đặt CUỐI danh sách. */
  destructive?: boolean
  /** Không khả dụng — hiện nhưng không chạy, và không dùng làm nút chính. */
  disabled?: boolean
  run: () => void | Promise<void>
}

/**
 * Mô tả cấp đang mở — dạng mà CẤP ĐANG MỞ đăng ký.
 *
 * `title` là nhãn CHỨC NĂNG ("Chi tiết tổ sản xuất"), không phải tên thực thể —
 * tên thực thể nằm trong thân trang để tiêu đề không bị dài và không nhảy
 * khi dữ liệu về sau.
 *
 * `title` và `actions` có thể là HÀM: chúng được đọc khi tiêu thụ chứ không
 * phải lúc đăng ký, nên đổi ngôn ngữ hoặc đổi quyền không cần đăng ký lại.
 */
export type MobileScreenDescriptor = {
  /** Khoá sở hữu — dùng để chặn descriptor cũ ghi đè descriptor mới. */
  ownerKey: string
  title: string | (() => string)
  /**
   * Nhãn nút lùi — mô tả ĐÍCH ĐẾN ("Quay lại Tổ sản xuất"), không phải tên
   * thực thể. Bắt buộc: nút lùi phải nói rõ sẽ về đâu.
   */
  backLabel: string | (() => string)
  /** Lùi đúng một cấp. */
  onBack: () => void
  actions:
    | readonly MobileScreenAction[]
    | (() => readonly MobileScreenAction[])
}

/** Dạng đã giải — tiêu đề và danh sách thao tác luôn là giá trị. */
export type ResolvedMobileScreen = {
  ownerKey: string
  title: string
  backLabel: string
  onBack: () => void
  actions: readonly MobileScreenAction[]
}

/**
 * Provider chỉ nhận descriptor khi màn đang ở chế độ mobile (<768px) và đang
 * có chiều sâu > 0. Ở gốc danh sách và trên desktop không có descriptor.
 */
export type MobileScreenRegistration = {
  /** Descriptor đã giải — `null` ở gốc danh sách, trên desktop, hay khi scope đổi. */
  descriptor: ResolvedMobileScreen | null
  /** Đăng ký descriptor của cấp đang mở; trả về hàm gỡ đăng ký. */
  register: (descriptor: MobileScreenDescriptor) => () => void
  /** Khoá sở hữu của scope hiện tại — thay đổi thì mọi descriptor cũ bị vô hiệu. */
  scopeKey: string
}
