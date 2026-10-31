'use client';

/**
 * Nội dung panel thông báo — dùng chung cho popover ở header (desktop) và sheet
 * đáy ở bottom nav (mobile), để khi có nguồn dữ liệu thật chỉ phải sửa một chỗ.
 *
 * Chưa có nguồn dữ liệu thông báo thật (cảnh báo hết hạn, thời
 * tiết, sâu bệnh — xem docs/bussiness) nên số đếm luôn 0 và panel hiện trạng
 * thái rỗng tường minh, không giả lập số liệu.
 */
export const NOTIFICATION_COUNT = 0;

export function NotificationPanel() {
  return (
    <div className="px-3 py-6 text-center text-sm text-muted-foreground">
      Chưa có thông báo mới
    </div>
  );
}
