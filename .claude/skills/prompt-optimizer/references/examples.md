# Ví dụ sử dụng

## Lite — đủ thông tin, xuất ngay

**Đầu vào:** “For the teams list, use Xuất Excel in Vietnamese and Export Excel in English. Run pnpm lint. Report in three lines in English.”

**Kết quả**

````markdown
# Cập nhật nhãn nút xuất Excel ở danh sách tổ

**Yêu cầu:** Hiển thị “Xuất Excel” khi dùng tiếng Việt và “Export Excel” khi dùng tiếng Anh.
**Phạm vi:** Component hiển thị nút và mọi từ điển `messages/{locale}.json` trong `project.inlang/settings.json`.
**Hoàn thành khi:** Nút lấy đúng nhãn theo ngôn ngữ qua `@/lib/i18n`. Chạy `pnpm lint`.
**Báo cáo:** Viết ba dòng bằng tiếng Anh, nêu thay đổi và kết quả lint.
````

## Full — hỏi gộp trước khi xuất

**Đầu vào:** “Ở trang chi tiết tổ, cho chọn vườn để gắn mã vùng trồng.”

**Lượt làm rõ**

1. Vai trò nào được dùng chức năng này?
2. Người dùng chọn từng vườn để lưu ngay hay chọn nhiều vườn rồi lưu một lần?
3. Với vườn đã gắn mã, người dùng có được bỏ chọn để gỡ không?

**Trả lời:** “Chỉ tổ trưởng, chọn nhiều rồi lưu một lần, cho bỏ chọn để gỡ. Chỉ phân tích UI, chưa code. Báo cáo bằng tiếng Việt trong một màn hình.”

**Kết quả sau khi đã đủ thông tin**

````markdown
# Phân tích luồng chọn vườn cho mã vùng trồng từ trang chi tiết tổ

## Vai trò và mục tiêu
Bạn là người thiết kế giao diện quản lý tổ. Đề xuất cách để tổ trưởng cập nhật nhiều vườn trong một lần lưu.

## Phạm vi
Chỉ phân tích UI trên trang chi tiết tổ. Bàn giao dưới dạng đề xuất để người giao việc duyệt.

## Phân tích
Đối chiếu luồng chọn nhiều vườn hiện có. Xác định component, trạng thái lựa chọn và cách lưu có thể tái sử dụng.

## Yêu cầu
Chỉ hiển thị thao tác cho tổ trưởng. Vườn đã gắn mã được chọn sẵn. Cho phép chọn thêm hoặc bỏ chọn để gỡ.

## Trình tự
Mô tả trạng thái khi mở, khi thay đổi lựa chọn và khi nhấn “Lưu thay đổi”.

## Tiêu chí hoàn thành
Đề xuất thể hiện rõ quyền thao tác, cách nhận biết các vườn sẽ gắn hoặc gỡ và thời điểm lưu cả nhóm.

## Báo cáo
Trình bày bằng tiếng Việt trong một màn hình, gồm luồng thao tác và các phần có thể tái sử dụng.

## Xử lý thông tin thiếu
Ghi “chưa xác định” cho hành vi mà nguồn hiện có chưa xác nhận.
````
